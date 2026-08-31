package gw.policy

/**
 * Multicurrency enhancement for policy period entity
 */
@Export
enhancement Multicurrency_PolicyPeriodEnhancement : PolicyPeriod {
  /**
   * Gets policy equity percentage by dividing the total equity / policy equity across all currency splinters of the policy period
   *
   * @return double policy equity percentage across all currency splinters
   */
  property get PolicyEquityPercentageAllCurrencies() : Double {
    return this.getPolicyEquityPercentage(this.TotalEquityChargeValueForAllCurrencies, this.PolicyEquityForAllCurrencies)
  }
}
