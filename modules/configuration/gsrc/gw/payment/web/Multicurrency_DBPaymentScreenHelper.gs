package gw.payment.web

uses gw.api.web.payment.DirectBillPaymentView
uses gw.api.web.payment.ModifyingDirectBillPaymentView
uses gw.api.web.payment.MoveDirectBillPaymentView
uses gw.api.web.payment.WhenModifyingDirectBillMoney

/**
 * A helper class used in Multicurrency_NewDirectBillPayment.pcf,
 * Multicurrency_NewDirectBillCreditDistribution.pcf,
 * Multicurrency_MoveDirectBillPayment.pcf,
 * and Multicurrency_ModifyDirectBillPaymentPopup.pcf
 */
@Export
class Multicurrency_DBPaymentScreenHelper {
  /**
   * Creates and returns a {@link DirectBillPaymentView} given
   * the {@link Account} and boolean value of isCreditDistribution
   *
   * @param account              Account to create a direct bill payment view from
   * @param isCreditDistribution boolean whether the DBpayment is a credit distribution
   * @return DirectBillPaymentView holding a direct bill payment
   */
  static function createDirectBillPaymentView(account : Account, isCreditDistribution : boolean) : DirectBillPaymentView {
    var view = DirectBillPaymentView.createView(account, isCreditDistribution)
    if (account.ListBill) {
      view.IncludeOnlyCriteria = DistributionLimitType.TC_OUTSTANDING
    } else {
      view.IncludeOnlyCriteria = account.DistributionLimitTypeFromPlan
    }
    return view
  }

  /**
   * Creates and returns a {@link MoveDirectBillPaymentView} given the {@link Account}
   * and the {@link DirectBillMoneyRcvd}
   *
   * @param account       Account to create a direct bill payment view from
   * @param originalMoney DirectBillMoneyRcvd original money
   * @return MoveDirectBillPaymentView holding a direct bill payment
   */
  static function createMoveDBPaymentView(account : Account, originalMoney : DirectBillMoneyRcvd) : MoveDirectBillPaymentView {
    var view = new MoveDirectBillPaymentView(originalMoney,
        DBPmntGroupingCriteria.TC_INVOICE, DBPmntAggregateCriteria.TC_ITEM)
    view.IncludeOnlyCriteria = account.DistributionLimitTypeFromPlan
    return view
  }

  /**
   * Creates and returns a {@link ModifyingDirectBillPaymentView} given
   * the {@link Account}, {@link DirectBillMoneyRcvd}, and {@link WhenModifyingDirectBillMoney}
   *
   * @param account                      Account to create a direct bill payment view from
   * @param originalMoney                DirectBillMoneyRcvd original money
   * @param whenModifyingDirectBillMoney WhenModifyingDirectBillMoney indicates if the distribution is editable
   * @return ModifyingDirectBillPaymentView holding a direct bill payment
   */
  static function createModifyingDBPaymentView(account : Account, originalMoney : DirectBillMoneyRcvd,
                                               whenModifyingDirectBillMoney : WhenModifyingDirectBillMoney) : ModifyingDirectBillPaymentView {
    var view = new ModifyingDirectBillPaymentView(originalMoney, DBPmntGroupingCriteria.TC_INVOICE,
        DBPmntAggregateCriteria.TC_ITEM, whenModifyingDirectBillMoney)
    if (account.ListBill) {
      view.IncludeOnlyCriteria = DistributionLimitType.TC_OUTSTANDING
    } else {
      view.IncludeOnlyCriteria = account.DistributionLimitTypeFromPlan;
    }
    return view
  }
}