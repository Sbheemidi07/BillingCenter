package gw.payment.web

uses gw.api.web.payment.DBPaymentDistItemGroup
uses gw.api.web.payment.DirectBillPaymentView
uses pcf.Multicurrency_AccountSummaryPopup
uses pcf.Multicurrency_ProducerDetailPopup

/**
 * A helper class used in {@link pcf.Multicurrency_EditDBPaymentScreen}
 */
@Export
class Multicurrency_EditDBPaymentHelper extends gw.api.web.payment.Multicurrency_EditDBPaymentHelper {

  /**
   * Provides support for pcf action on the given invoice item to direct the user to the appropriate account or producer popup
   *
   * @param invoiceItem to determine payer for screen action
   */
  function itemPayerAction(invoiceItem : InvoiceItem) {
    var payer = invoiceItem.Payer
    if (payer typeis Account) {
      Multicurrency_AccountSummaryPopup.push(payer.MainCurrencyAccount)
      return
    }
    if (payer typeis Producer) {
      Multicurrency_ProducerDetailPopup.push(payer.ProducerCurrencyGroup.MainProducer ?: payer)
      return
    }
    throw new IllegalArgumentException()
  }

  /**
   * Resets the DistItems and IncludeOnlyCriteria on the screen DirectBillPaymentViewEntity
   *
   * @param paymentView holds the direct bill payment with additional details for screen functionality
   * @param accountRole designates owner/payer/both relationship
   * @param accountsSelected designates parent, child, or either
   * @param itemGroups item groups with associated dist items.
   * @param shouldUseUnappliedFund boolean indicates if the unapplied fund amount is available to use for distribution
   */
  function resetIncludeOnlyCriteria(paymentView : DirectBillPaymentView, accountRole : DirectBillPmntAcctRole,
                                           accountsSelected : DirectBillPmntAccts, itemGroups : List<DBPaymentDistItemGroup>,
                                           shouldUseUnappliedFund : boolean) {
    if (paymentView.TargetAccount.ListBill) {
      paymentView.IncludeOnlyCriteria = DistributionLimitType.TC_OUTSTANDING
    } else {
      paymentView.IncludeOnlyCriteria = paymentView.TargetAccount.DistributionLimitTypeFromPlan;
    }
    resetDistItemsWithNewCriteria(paymentView, accountRole, accountsSelected, itemGroups, shouldUseUnappliedFund)
  }

  /**
   * Returns true if any unapplied associated with the account has funds available
   *
   * @param paymentView holds the direct bill payment with additional details for screen functionality
   * @return boolean true if any unapplied associated with the account has funds available
   */
  function anyUnappliedFundHasMoney(paymentView : DirectBillPaymentView) : boolean {
    var account = paymentView.Payment.Account
    return account.getDefaultUnappliedFund().Balance.IsPositive ||
        account.DesignatedUnappliedFunds.hasMatch(\unappliedFund -> unappliedFund.Balance.IsPositive)
  }

}