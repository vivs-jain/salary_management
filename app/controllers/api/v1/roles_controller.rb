
module Api
  module V1
    class RolesController < ApplicationController
      before_action :authenticate_user!
      before_action -> {
        authorize_permission!("roles", "view")
      }

      before_action :set_role, only: [:show]

      def index
        roles = Role
          .left_joins(:users)
          .select(
            "roles.*",
            "COUNT(DISTINCT users.id) AS users_count"
          )
          .group("roles.id")
          .order(:name)

        render json: {
          roles: roles.map { |role| role_response(role) }
        }, status: :ok
      end

      def show
        render json: {
          role: role_response(@role, include_permissions: true)
        }, status: :ok
      end

      private

      def set_role
        @role = Role.find_by(id: params[:id])

        unless @role
          render json: {
            error: "Role not found"
          }, status: :not_found
        end
      end

      def role_response(role, include_permissions: false)
        response = {
          id: role.id,
          name: role.name,
          description: role.description,
          active: role.active,
          users_count: role.respond_to?(:users_count) ?
            role.users_count : role.users.count,
          permissions_count: role.permissions.count
        }

        if include_permissions
          response[:permissions] = role.permissions.map do |permission|
            {
              id: permission.id,
              name: permission.name,
              module_name: permission.module_name,
              action: permission.action
            }
          end
        end

        response
      end
    end
  end
end
