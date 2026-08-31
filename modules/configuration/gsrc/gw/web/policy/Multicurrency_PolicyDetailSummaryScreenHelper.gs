package gw.web.policy

uses gw.api.util.Percentage
uses gw.pl.currency.MonetaryAmount
uses pcf.ChangeBillingMethodToAgencyBillPopup

uses java.math.BigDecimal

/**
 * Helper class used on the {@link pcf.Multicurrency_PolicyDetailSummaryScreen}
 * <p>Customers can choose to extend this class to override the behaviors or create more functionalities.</p>
 */
@Export
class Multicurrency_PolicyDetailSummaryScreenHelper extends gw.api.web.policy.Multicurrency_PolicyDetailSummaryScreenHelper {

  construct(policyPeriod : PolicyPeriod) {
    super(policyPeriod)
  }

  /**
   * Directs user to the {@link pcf.ChangeBillingMethodToAgencyBillPopup}
   */
  function changeBillingMethodToAgencyBill() {
    _policyPeriod.validateCanChangeToAgencyBill()
    ChangeBillingMethodToAgencyBillPopup.push(_policyPeriod)
  }

  /**
   * Calculates display safe percentage from the input value numerator and total value denominator
   *
   * @param value      numerator to calculate percentage for display
   * @param totalValue denominator to calculate percentage for display
   * @return BigDecimal percentage for display
   */
  function calculatePointsForDisplay(value : MonetaryAmount, totalValue : MonetaryAmount) : BigDecimal {
    return Percentage.fromDisplaySafeRatioBetween(value, totalValue).Points.resolve(4, HALF_UP)
  }
}