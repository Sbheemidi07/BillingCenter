package gw.accounting

uses gw.api.locale.DisplayKey

/**
 * Multicurrency helper class extending the single currency {@link NewRecaptureChargeHelper} used on the {@link pcf.Multicurrency_RecaptureDetailsScreen}
 */
@Export
class Multicurrency_NewRecaptureChargeHelper extends NewRecaptureChargeHelper {
  construct(account: Account){
    super(account);
  }

  /**
   * Validates the amount of the recapture charge and returns a formatted string validation expression
   * @return string describing the validation of the recapture charge amount
   */
  public function validateChargeAmount(): String {
    var currentAmount = RecaptureChargeInitializer.Amount
    if (not currentAmount.IsPositive) {
      return DisplayKey.get("Web.ChargeDetailsScreen.RecaptureChargeInvalidAmount")
    }
    if (not RecaptureUnappliedFund.Balance.IsNegative) {
      return DisplayKey.get("Web.ChargeDetailsScreen.UnappliedNotNegativeForRecaptureCharge")
    }
    return ((currentAmount <= RecaptureUnappliedFund.Balance.abs()) ? null : DisplayKey.get("Web.ChargeDetailsScreen.RecaptureChargeLargerNegUnapplied"))
  }
}