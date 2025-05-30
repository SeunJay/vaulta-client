package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
)

func BeneficiaryRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	beneficiary := server.Group("/beneficiary", handler.AuthenticatedUserMiddleware())
	{
		beneficiary.POST("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.CreateBeneficiary)
		beneficiary.PATCH("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.UpdateBeneficiary)
		beneficiary.GET("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetSingleBeneficiary)
		beneficiary.GET("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetAllBeneficiaries)
		beneficiary.DELETE("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.DeleteBeneficiary)
	}

}
