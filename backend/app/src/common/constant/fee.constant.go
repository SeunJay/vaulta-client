package constant

type TransferTypeDto string

const (
	TransferTypeDtoWalletToWallet         TransferTypeDto = "wallet-to-wallet"
	TransferTypeDtoWalletToExternalWallet TransferTypeDto = "wallet-to-external-wallet"
)

func (t TransferTypeDto) IsValid() bool {
	switch t {
	case TransferTypeDtoWalletToWallet,
		TransferTypeDtoWalletToExternalWallet:
		return true
	}
	return false
}
