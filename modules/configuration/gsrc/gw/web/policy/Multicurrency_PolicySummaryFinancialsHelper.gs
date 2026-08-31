package gw.web.policy

uses com.google.common.collect.Lists
uses gw.api.domain.accounting.ChargePatternKey
uses gw.api.web.color.GWColor
uses gw.pl.currency.MonetaryAmount
uses gw.pl.currency.MonetaryAmounts
uses gw.web.summary.SummaryChartEntry
uses gw.web.summary.SummaryChartMonetaryEntry
uses gw.web.summary.SummaryChartPercentageEntry
uses gw.web.summary.SummaryHelper
uses gw.lang.Deprecated
uses entity.BaseDist
uses entity.ChargePattern
uses entity.Invoice

/**
 * Encapsulates the value and display logic used to display the
 * financials information for a {@link PolicyPeriod} on a multicurrency summary
 * display.
 */
@Export
class Multicurrency_PolicySummaryFinancialsHelper extends PolicySummaryFinancialsHelper {
  final var _allPolicyPeriods : List<PolicyPeriod>
  var _nextDueInvoices : Invoice[]
  var _lastPayment : BaseDist

  static var LateFeeChargePattern : ChargePattern = null

  construct(policyPeriod : PolicyPeriod) {
    super(policyPeriod)
    _allPolicyPeriods = Collections.unmodifiableList(policyPeriod.PolicyPeriodsForAllCurrencies.toList())
  }

  override property get NextDueInvoices() : Invoice[] {
    if (_nextDueInvoices == null) {
      var allNextInvoices = _allPolicyPeriods.flatMap(\elt -> elt.NextDueInvoices.toList())
      if(allNextInvoices.isEmpty()){
        return allNextInvoices.toTypedArray()
      }
      var soonestDate = allNextInvoices.map(\elt -> elt.DueDate).min()
      _nextDueInvoices = allNextInvoices.where(\inv -> inv.DueDate == soonestDate).toTypedArray()
    }
    return _nextDueInvoices
  }

  override property get ExpectedPayment() : MonetaryAmount {
    if (_allPolicyPeriods.allMatch(\pp -> pp.Status != TC_INFORCE)) {
      return null
    }
    return OutstandingAmountForAllCurrencies
  }

  override property get UnsettledLateFeesAmount() : MonetaryAmount {
    if (LateFeeChargePattern == null) {
      LateFeeChargePattern = ChargePatternKey.POLICYLATEFEE.get()
    }
    final var amounts = PolicyPeriod.AllChargesForAllCurrencies
        .where(\ charge -> charge.ChargePattern == LateFeeChargePattern
            and not (charge.Reversed or charge.Reversal))
        // unsettled should account for write-offs so just walk the items...
        .flatMap(\ lateCharge -> lateCharge.InvoiceItems)
        .map(\ invoiceItem -> invoiceItem.GrossUnsettledAmount)
    if (amounts == null || amounts.IsEmpty) {
      return 0bd.ofCurrency(PolicyPeriod.Currency)
    }
    var total = MonetaryAmounts.convertAndSum(amounts, PolicyPeriod.Currency)
    return total.IsNegative ? 0bd.ofCurrency(PolicyPeriod.Currency) : total
  }

  override property get LastPayment() : BaseDist {
    if (_lastPayment == null) {
      _lastPayment = PolicyPeriod.ActualPaymentsForAllCurrencies
          .where(\item -> item != null).orderByDescending(\bpi -> bpi.ExecutedDate)
          .first().BaseDist
    }
    return _lastPayment
  }

  override property get PolicyValuesChartEntries() : List<SummaryChartEntry> {
    var entries = Lists.newArrayList<SummaryChartEntry>()

    entries.add(new SummaryChartMonetaryEntry('Web.PolicySummary.Financials.PolicyValue.Unbilled',
        UnbilledAmountForAllCurrencies, GWColor.THEME_PROGRESS_UNSTARTED))
    entries.add(new SummaryChartMonetaryEntry('Web.PolicySummary.Financials.PolicyValue.Paid',
        PaidAmountForAllCurrencies, GWColor.THEME_PROGRESS_COMPLETE))
    entries.add(new SummaryChartMonetaryEntry('Web.PolicySummary.Financials.PolicyValue.WrittenOff',
        WrittenOffAmountForAllCurrencies, GWColor.THEME_PROGRESS_ABANDONDED))
    entries.add( new SummaryChartMonetaryEntry('Web.PolicySummary.Financials.PolicyValue.Billed',
        BilledAmountForAllCurrencies, GWColor.THEME_PROGRESS_INPROGRESS))
    entries.add(new SummaryChartMonetaryEntry('Web.PolicySummary.Financials.PolicyValue.PastDue',
        DueAmountForAllCurrencies, GWColor.THEME_PROGRESS_OVERDUE))
    return entries
  }

  @Deprecated(:value="This was never used OOTB and will probably be removed in the future.", :version="BC 10.0.0")
  override property get PolicyEarningsChartEntries() : List<SummaryChartEntry> {
    final var totalPremium = PolicyPeriod.TotalEquityChargeValueForAllCurrencies
    final var earnedPremium = PolicyPeriod.EarnedAmountForAllCurrencies
    return { /* in legend order */
        new SummaryChartPercentageEntry('Web.PolicySummary.Financials.PolicyEarnings.EarnedPremium',
            earnedPremium, totalPremium, GWColor.THEME_NEW),
        new SummaryChartPercentageEntry('Web.PolicySummary.Financials.PolicyEarnings.Balance',
            totalPremium - earnedPremium, totalPremium, GWColor.THEME_ALERT_INFO)
    }
  }

  override property get PaidThroughDate() : String {
    // this is meaninless unless there is only one policy period/currency
    var paidThroughDate =  PolicyPeriod.PaidThroughDate
    return _allPolicyPeriods.Count != 1 or paidThroughDate == null ?  "" : paidThroughDate.format(SummaryHelper.FullDateFormat)
  }

  /**
   * Gets the designated unapplied balance across all policy period currency splinters
   *
   * @return MonetaryAmount sum of designated unapplied balances
   */
  property get DesignatedUnappliedFundBalance() : MonetaryAmount {
    var balances = _allPolicyPeriods.map(\plcyPeriod -> plcyPeriod.Policy.getDesignatedUnappliedFund(plcyPeriod.Account))
        .where(\fund -> fund != null)
        .map(\fund -> fund.Balance)
        .toTypedArray()
    return convertAndSum(balances)
  }

  private function convertAndSum(amounts : MonetaryAmount[]) : MonetaryAmount {
    if (amounts == null) {
      return 0bd.ofCurrency(PolicyPeriod.Currency)
    }
    return MonetaryAmounts.convertAndSum(amounts, PolicyPeriod.Currency)
  }
}