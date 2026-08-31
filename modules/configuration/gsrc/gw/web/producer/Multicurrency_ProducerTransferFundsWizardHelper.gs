package gw.web.producer

uses gw.api.locale.DisplayKey
uses gw.api.web.transaction.FundsTransferUtil

/**
 * Helper class used at the {@link pcf.Multicurrency_ProducerTransferFundsWizard}
 */
@Export
class Multicurrency_ProducerTransferFundsWizardHelper {

  /**
   * Creates a new funds transfer util for the source producer to hold details of the transfer
   *
   * @param producer as the source of funds transfer
   * @return FundsTransferUtil for the source producer
   */
  function createFundTransferUtil(producer : Producer) : FundsTransferUtil {
    var transferUtil = new FundsTransferUtil()
    transferUtil.SourceOwner = producer
    transferUtil.TargetType = TAccountOwnerType.TC_PRODUCER
    transferUtil.addToTransfers(new FundsTransfer(producer.Currency))
    return transferUtil
  }

  /**
   * Validates that there is enough available funds for the funds transfer
   *
   * @param fundsTransferUtil to validate if the source has enough funds available for transfer
   */
  function validateTransferAmount(fundsTransferUtil : FundsTransferUtil) {
    if (!fundsTransferUtil.validateAmounts()) {
      throw new gw.api.util.DisplayableException(DisplayKey.get("Web.NewTransferWizard.InsufficientUnappliedFundsForTransfer"))
    }
  }

}