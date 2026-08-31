package gw.web.account

uses gw.api.locale.DisplayKey
uses gw.api.web.transaction.FundsTransferUtil

/**
 * Helper class used at the {@link pcf.Multicurrency_AccountNewTransferWizard}
 */
@Export
class Multicurrency_AccountNewTransferWizardHelper {
  /**
   * Creates a new funds transfer util for the source account to hold details of the transfer
   *
   * @param account as the source of funds transfer
   * @return FundsTransferUtil for the source account
   */
  static function createNewFundsTransferUtil(account : Account) : FundsTransferUtil {
    var fundsTransferUtil = new FundsTransferUtil();
    fundsTransferUtil.addToTransfers(new FundsTransfer(account.Currency))
    fundsTransferUtil.SourceOwner = account;
    return fundsTransferUtil;
  }

  /**
   * Validates that there is enough available funds for the funds transfer
   *
   * @param fundsTransferUtil to validate if the source has enough funds available for transfer
   */
  static function validateTransferAmount(fundsTransferUtil : FundsTransferUtil) {
    if (!fundsTransferUtil.validateAmounts()) {
      throw new gw.api.util.DisplayableException(DisplayKey.get("Web.NewTransferWizard.InsufficientUnappliedFundsForTransfer"))
    }
  }
}