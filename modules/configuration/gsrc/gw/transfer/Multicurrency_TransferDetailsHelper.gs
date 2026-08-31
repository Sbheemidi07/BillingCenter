package gw.transfer

uses gw.api.web.transaction.FundsTransferUtil

/**
 * Helper used at the {@link pcf.Multicurrency_TransferDetailsDV}
 */
@Export
class Multicurrency_TransferDetailsHelper {
  /**
   * Removes the transfer target from the {@link FundsTransferUtil}'s set of transfer targets
   *
   * @param transfer transfer target to remove
   * @param fundsTransferUtil to remove the transfer target from
   */
  public static function removeRow(transfer : FundsTransfer, fundsTransferUtil : FundsTransferUtil) {
    transfer.remove();
    fundsTransferUtil.removeFromTransfers(transfer);
  }

  /**
   * Removes all transfer targets from the {@link FundsTransferUtil}'s set of transfer targets
   *
   * @param fundsTransferUtil to remove all transfer targets from
   */
  public static function cleanRows(fundsTransferUtil : FundsTransferUtil) {
    fundsTransferUtil.TransferTargets.each(\transfer : FundsTransfer -> removeRow(transfer, fundsTransferUtil));
    fundsTransferUtil.addToTransfers(new FundsTransfer(fundsTransferUtil.SourceOwner.Currency))
  }

  /**
   * Returns the available source types for funds transfer
   *
   * @return TAccountOwnerType[] that are available for funds transfer
   */
  public static function getAvailableSourceTypes() : TAccountOwnerType[] {
    return new TAccountOwnerType[]{TAccountOwnerType.TC_ACCOUNT,
        TAccountOwnerType.TC_PRODUCER}
  }
}