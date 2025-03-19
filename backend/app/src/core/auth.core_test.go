package core

import (
	"testing"

	_ "backend.app/testing_init"
)

func TestSignUp(t *testing.T) {
	// mockCtrl := gomock.NewController(t)
	// defer mockCtrl.Finish()
	// config := &config.ConfigType{}
	// fakeSignUpDto1 := fake.FakeSignupDto("ajayi@gmail.com", "password123$", "ajayi", "adeyemi")

	// fakeUser1 := fake.FakeUser(fakeSignUpDto1.Email, fakeSignUpDto1.Password, fakeSignUpDto1.LastName, fakeSignUpDto1.FirstName)
	// //fakeUser2:= fake.FakeUser("balogun@gmail.com","password123$","balogun","adeyemi")
	// ctx := context.Background()
	// mockRepo := mock_repo.NewMockOperations(mockCtrl)

	// duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlState))
	// mockToken := mock_token.NewMockTokenOperations(mockCtrl)

	// testCore := &Core{
	// 	repo:         mockRepo,
	// 	TokenService: mockToken,
	// 	emailService: map[string]email.EmailService{
	// 		"sendgrid": email.NewSendGrid(config),
	// 	},
	// }
	// key := fmt.Sprintf("%s:%s", constants.RedisKeyConfirmEmail, fakeSignUpDto1.Email)
	// mockRepo.EXPECT().GetUserByEmail(ctx, fakeSignUpDto1.Email).Return(fakeUser1, nil).Times(1)
	// mockToken.EXPECT().SetToken(ctx, key, &duration).Return("123456").Times(1)

	// result := testCore.SignUp(ctx, fakeSignUpDto1)
	// require.NoError(t, result.Error)
	// require.Equal(t, result.Error, nil)
}
