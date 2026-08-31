package libraries

uses gw.api.domain.delinquency.DelinquencyTarget

/**
 * Multicurrency enhancement to Delinquency Target entity
 */
@Export
enhancement Multicurrency_DelinquencyTargetExt : DelinquencyTarget {

  /**
   * Checks if any currency splinter associated with this delinquency target has an active delinquency
   *
   * @return boolean true if any splinter has an active delinquency out of grace period
   */
  final function hasActiveDelinquenciesOutOfGracePeriodForAllCurrencies() : boolean {
    if (this typeis Account) {
      for (var account in this.AllAssociatedAccounts) {
        if (account.hasActiveDelinquenciesOutOfGracePeriod()) {
          return true
        }
      }
      return false
    }

    if (this typeis PolicyPeriod) {
      for (var policyPeriod in this.PolicyPeriodsForAllCurrencies) {
        if (policyPeriod.hasActiveDelinquenciesOutOfGracePeriod()) {
          return true
        }
      }
    }
    return false
  }

}
