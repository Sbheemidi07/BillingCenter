package gw.policy

uses gw.api.util.DateUtil
uses gw.pl.currency.MonetaryAmount
uses gw.pl.currency.MonetaryAmounts

@Export
enhancement Multicurrency_PolicyPeriodArchiveSummaryEnhancement : PolicyPeriodArchiveSummary {
  property get PremiumChargesAllCurrencies() : MonetaryAmount {
    var allPremiumCharges = this.PolicyPeriod.PolicyPeriodsForAllCurrencies
        .map(\pp -> pp.PolicyPeriodArchiveSummary.PremiumCharges)
    return MonetaryAmounts.convertAndSum(allPremiumCharges, this.PolicyPeriod.Currency)
  }

  property get OtherChargesAllCurrencies() : MonetaryAmount {
    var allOtherCharges = this.PolicyPeriod.PolicyPeriodsForAllCurrencies
        .map(\pp -> pp.PolicyPeriodArchiveSummary.OtherCharges)
    return MonetaryAmounts.convertAndSum(allOtherCharges, this.PolicyPeriod.Currency)
  }

  property get PaidAllCurrencies() : MonetaryAmount {
    var allPaid = this.PolicyPeriod.PolicyPeriodsForAllCurrencies
        .map(\pp -> pp.PolicyPeriodArchiveSummary.Paid)
    return MonetaryAmounts.convertAndSum(allPaid, this.PolicyPeriod.Currency)
  }

  property get WriteOffAllCurrencies() : MonetaryAmount {
    var allWrittenOff = this.PolicyPeriod.PolicyPeriodsForAllCurrencies
        .map(\pp -> pp.PolicyPeriodArchiveSummary.WrittenOff)
    return MonetaryAmounts.convertAndSum(allWrittenOff, this.PolicyPeriod.Currency)
  }
}
