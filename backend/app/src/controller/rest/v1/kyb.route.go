package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
)

// KYBRoutes stores all kyb routes
func KYBRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	kyb := server.Group("/kyb", handler.AuthenticatedUserMiddleware())
	{
		/** BUSINESS INFORMATION  ***/
		kyb.PATCH("/submit-company-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SubmitCompanyInformation)
		kyb.PATCH("/resubmit-company-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.ReSubmitCompanyInformation)

		kyb.PATCH("/submit-txn-profile",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SubmitTransactionProfile)
		kyb.PATCH("/resubmit-txn-profile",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.ReSubmitTransactionProfile)

		kyb.PATCH("/submit-entity-address",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SubmitEntityAddress)
		kyb.PATCH("/resubmit-entity-address",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.ReSubmitEntityAddress)

		kyb.PATCH("/submit-contact-person-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SubmitContactPerson)
		kyb.PATCH("/resubmit-contact-person-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.ReSubmitContactPerson)

		/** DIRECTOR INFORMATION  ***/
		kyb.POST("/submit-director-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SubmitDirectorInformation)
		kyb.PATCH("/resubmit-director-info/:director_id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.ReSubmitDirectorInformation)

		kyb.GET("/director-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.GetDirectors)
		kyb.GET("/director-info/:director_id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.GetSingleDirector)
		kyb.DELETE("/director-info/:director_id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.DeleteDirectorInfo)

		/******* ENTITY WITH SHARES ********/
		kyb.POST("/submit-entity-with-shares",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SubmitEntityWithShares)
		kyb.PATCH("/resubmit-entity-with-shares/:entity_id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.ReSubmitEntityWithShares)
		kyb.DELETE("/entities-with-shares/:entity_id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.DeleteEntityWithShares)
		kyb.GET("/entity-with-shares",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.GetAllEntitiesWithShares)
		kyb.GET("/entity-with-shares/:entity_id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.GetSingleEntityWithShares)

		/******** BIOMETRICS INFORMATION*********/
		kyb.POST("/biometrics-verification",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.SendBiometricVerification)
		// kyb.PATCH("/resend-biometrics-verification",
		// 	handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
		// 	handler.ReSendBiometricVerification)
		kyb.GET("/biometrics-info",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.GetBiometricInfo)

		/********* DOCUMENTS UPLOAD **********/
		kyb.POST("/upload-document",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.UploadDocument)
		kyb.GET("/documents",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.GetDocuments)

	}
}
