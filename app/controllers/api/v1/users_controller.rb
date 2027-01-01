
module Api
  module V1
    class UsersController < ApplicationController

      before_action :authenticate_user!

      before_action -> {
        authorize_permission!("users", "view")
      }, only: [:index]

      before_action -> {
        authorize_permission!("users", "create")
      }, only: [:create, :show]

      before_action -> {
        authorize_permission!("users", "update")
      }, only: [:update]

      before_action -> {
        authorize_permission!("users", "deactivate")
      }, only: [:deactivate]

      before_action -> {
        authorize_permission!("users", "update")
      }, only: [:activate]

      # GET /api/v1/users
      def index
        users = User.all

        if params[:search].present?
          search_term = "%#{User.sanitize_sql_like(params[:search].strip)}%"

          users = users.where(
            "first_name LIKE :search OR last_name LIKE :search OR email LIKE :search",
            search: search_term
          )
        end

        if %w[true false].include?(params[:active].to_s.downcase)
          active_status = params[:active].to_s.downcase == "true"
          users = users.where(active: active_status)
        end

        allowed_sort_columns = %w[
          id first_name last_name email created_at last_login_at
        ]

        sort_column = params[:sort].to_s
        sort_column = "created_at" unless allowed_sort_columns.include?(sort_column)

        sort_direction = params[:direction].to_s.downcase
        sort_direction = %w[asc desc].include?(sort_direction) ? sort_direction : "desc"

        users = users.order(sort_column => sort_direction)

        page = [params[:page].to_i, 1].max

        per_page = params[:per_page].present? ? params[:per_page].to_i : 25
        per_page = 25 if per_page < 1
        per_page = [per_page, 100].min

        total_count = users.count
        total_pages = (total_count.to_f / per_page).ceil

        users = users
          .select(
            :id,
            :first_name,
            :last_name,
            :email,
            :active,
            :last_login_at,
            :created_at
          )
          .offset((page - 1) * per_page)
          .limit(per_page)

        render json: {
          users: users,
          pagination: {
            current_page: page,
            per_page: per_page,
            total_records: total_count,
            total_pages: total_pages
          }
        }, status: :ok
      end

      def show
        user = User.find_by(id: params[:id])

        unless user
          render json: {
            error: "User not found"
          }, status: :not_found
          return
        end

        render json: {
          user: {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            active: user.active,
            last_login_at: user.last_login_at,
            created_at: user.created_at,
            updated_at: user.updated_at,
            roles: user.roles.map do |role|
              {
                id: role.id,
                name: role.name,
                description: role.description
              }
            end
          }
        }, status: :ok
      end

      # POST /api/v1/users

      def create
        user = nil
        role_assignment_error = nil

        User.transaction do
          user = User.new(user_params.except(:role_ids))
          user.valid? #user.save!

          requested_role_ids = user_params[:role_ids]

          if requested_role_ids.present?
            unless current_user.has_permission?("roles", "assign")
              role_assignment_error = "You are not authorized to assign roles"
              raise ActiveRecord::Rollback
            end

            roles = Role.where(id: requested_role_ids.uniq, active: true)

            unless roles.count == requested_role_ids.uniq.count
              role_assignment_error = "One or more selected roles are invalid or inactive"
              raise ActiveRecord::Rollback
            end

            user.roles = roles
          end
        end

        if role_assignment_error
          render json: {
            error: role_assignment_error
          }, status: :forbidden
          return
        end

        render json: {
          message: "User created successfully",
          user: user_response(user)
        }, status: :created

      rescue ActiveRecord::RecordInvalid => e
        render json: {
          error: e.record.errors.full_messages
        }, status: :unprocessable_entity

      rescue ActionController::ParameterMissing => e
        render json: {
          error: e.message
        }, status: :bad_request
      end

      # PATCH /api/v1/users/:id
      
      def update
        user = User.find_by(id: params[:id])

        unless user
          render json: {
            error: "User not found"
          }, status: :not_found
          return
        end

        attributes = user_params
        role_ids_requested = params[:user].key?("role_ids")
        role_ids = attributes.delete(:role_ids)

        # Ignore blank passwords during ordinary profile updates.
        if attributes[:password].blank?
          attributes.delete(:password)
          attributes.delete(:password_confirmation)
        end

        # Prevent self-deactivation.
        if user.id == current_user.id &&
           attributes.key?(:active) &&
           ActiveModel::Type::Boolean.new.cast(attributes[:active]) == false

          render json: {
            error: "You cannot deactivate your own account"
          }, status: :forbidden
          return
        end

        # Deactivation requires a separate permission.
        if user.active? &&
           attributes.key?(:active) &&
           ActiveModel::Type::Boolean.new.cast(attributes[:active]) == false &&
           !current_user.has_permission?("users", "deactivate")

          render json: {
            error: "You are not authorized to deactivate users"
          }, status: :forbidden
          return
        end

        # Role assignment requires a separate permission.
        if role_ids_requested &&
           !current_user.has_permission?("roles", "assign")

          render json: {
            error: "You are not authorized to assign roles"
          }, status: :forbidden
          return
        end

        role_assignment_error = nil

        User.transaction do
          user.update!(attributes)

          if role_ids_requested
            role_ids ||= []
            role_ids = role_ids.map(&:to_i).uniq

            roles = Role.where(id: role_ids, active: true)

            unless roles.count == role_ids.count
              role_assignment_error = "One or more selected roles are invalid or inactive"
              raise ActiveRecord::Rollback
            end

            user.roles = roles
          end
        end

        if role_assignment_error
          render json: {
            error: role_assignment_error
          }, status: :unprocessable_entity
          return
        end

        render json: {
          message: "User updated successfully",
          user: user_response(user)
        }, status: :ok

      rescue ActiveRecord::RecordInvalid => e
        render json: {
          error: e.record.errors.full_messages
        }, status: :unprocessable_entity

      rescue ActionController::ParameterMissing => e
        render json: {
          error: e.message
        }, status: :bad_request
      end


      # PATCH /api/v1/users/:id/deactivate
      def deactivate
        user = User.find_by(id: params[:id])

        unless user
          render json: {
            error: "User not found"
          }, status: :not_found
          return
        end

        if user.id == current_user.id
          render json: {
            error: "You cannot deactivate your own account"
          }, status: :forbidden
          return
        end

        unless user.active?
          render json: {
            error: "User is already inactive"
          }, status: :unprocessable_entity
          return
        end

        user.update!(active: false)

        render json: {
          message: "User deactivated successfully",
          user: user_response(user)
        }, status: :ok

      rescue ActiveRecord::RecordInvalid => e
        render json: {
          error: e.record.errors.full_messages
        }, status: :unprocessable_entity
      end

      
      # PATCH /api/v1/users/:id/activate
      def activate
        user = User.find_by(id: params[:id])

        unless user
          render json: {
            error: "User not found"
          }, status: :not_found
          return
        end

        if user.active?
          render json: {
            error: "User is already active"
          }, status: :unprocessable_entity
          return
        end

        user.update!(active: true)

        render json: {
          message: "User activated successfully",
          user: user_response(user)
        }, status: :ok

      rescue ActiveRecord::RecordInvalid => e
        render json: {
          error: e.record.errors.full_messages
        }, status: :unprocessable_entity
      end


      private

      def user_params
        params.require(:user).permit(
          :first_name,
          :last_name,
          :email,
          :password,
          :password_confirmation,
          :active,
          role_ids: []
        )
      end

      def user_response(user)
        {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          active: user.active,
          last_login_at: user.last_login_at,
          created_at: user.created_at,
          roles: user.roles.pluck(:name)
        }
      end

    end
  end
end
