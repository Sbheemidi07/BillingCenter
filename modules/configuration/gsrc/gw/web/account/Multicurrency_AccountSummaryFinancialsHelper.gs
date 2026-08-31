package gw.web.account

uses com.google.common.collect.Lists
uses gw.api.database.Query
uses gw.api.database.Relop
uses gw.api.domain.accounting.ChargePatternKey
uses gw.api.locale.DisplayKey
uses gw.api.web.color.GWColor
uses gw.pl.currency.MonetaryAmount
uses gw.pl.currency.MonetaryAmounts
uses gw.web.summary.SummaryChartEntry
uses gw.web.summary.SummaryChartMonetaryEntry

/**
 * Helper class used at various multicurrency account screens to assist in calculating account summary financials
 */
@Export
class Multicurrency_AccountSummaryFinancialsHelper extends AccountSummaryFinancialsHelper {
  final var _allAccounts : List<Account>

  construct(account : Account) {
    super(account)
    _allAccounts = Collections.unmodifiableList(account.AllAssociatedAccounts.toList())
  }

  /**
   * Gets the last payment received
   *
   * @return DirectBillMoneyRcvd last payment received
   */
  override property get LastPaymentReceived() : DirectBillMoneyRcvd {
    return Account.findReceivedPaymentMoneysSortedByReceivedDateForAllCurrencies()
        .where(\dbmr -> !dbmr.isReversed())
        .last()
  }

  /**
   * Amount of the last payment received
   *
   * @return MonetaryAmoutn of the last payment received
   */
  property get LastPaymentReceivedAmountDisplayed() : MonetaryAmount {
    return LastPaymentReceived != null ? LastPaymentReceived.Amount : new MonetaryAmount(0, Account.getCurrency())
  }

  /**
   * Label indicating when the next invoice is due. If a next invoice exists, will return a formatted string indicating the date.
   *
   * @return String label indicating when the next invoice is due
   */
  override property get NextInvoiceDueLabel() : String {
    var nextDueInvoice = this.NextDueInvoice
    if (nextDueInvoice != null) {
      return DisplayKey.get('Web.AccountSummary.Financials.NextDueInvoice',
          getBestDateFormatAccordingToLocale(ON_DATE_LABEL_FORMAT, nextDueInvoice.DueDate))
    }
    return DisplayKey.get('Web.AccountSummary.Financials.NextDueInvoice.NoInvoices')
  }

  /**
   * Gets the next due invoice
   *
   * @return AccountInvoice for the next invoice due
   */
  property get NextDueInvoice() : AccountInvoice {
    var allFirstInvoices = _allAccounts.map(\acct -> acct.NextDueInvoice).where(\nid -> nid != null)
    if (allFirstInvoices.isEmpty()){
      return null
    }
    return allFirstInvoices.orderBy(\acInv -> acInv.DueDate).first()
  }

  /**
   * Amount of the next invoice due
   *
   * @return MonetaryAmount of the next invoice due
   */
  override property get NextInvoiceDue() : MonetaryAmount {
    var dueDate = this.NextDueInvoice.DueDate
    var dueInvoices = _allAccounts.flatMap(\acct -> acct.AllNextDueInvoicesWithSameDueDate.toList())
        .where(\inv -> inv.DueDate == dueDate)
    var amountsDue = dueInvoices.map(\invoice -> invoice.AmountDue).toTypedArray()
    return convertAndSum(amountsDue)
  }

  /**
   * Returns a count of planned invoices
   *
   * @return count of planned invoices
   */
  property get PlannedInvoicesCount() : int {
    var plannedInvoices = Query.make(AccountInvoice)
        .compareIn(AccountInvoice#Account, _allAccounts.toTypedArray())
        .compare(AccountInvoice.STATUS_PROP.get(), Relop.Equals, InvoiceStatus.TC_PLANNED);
    return plannedInvoices.select().Count
  }

  /**
   * Returns the expected payment amount that is determined from the outstanding amount for all currencies
   *
   * @return MonetaryAmount of the expected payment
   */
  override property get ExpectedPayment() : MonetaryAmount {
    return OutstandingAmountForAllCurrencies
  }

  /**
   * Returns the payoff amount that is the determined from the remaining balance for all currencies
   *
   * @return MonetaryAmount of the payoff amount
   */
  override property get PayoffAmount() : MonetaryAmount {
    return RemainingBalanceForAllCurrencies
  }

  /**
   * Returns a list of entries used to populate the account summary chart.
   * These include unbilled, paid, written off, billed, and due amounts for all currencies
   *
   * @return entries used to populate the account summary chart
   */
  override property get ChartValues() : List<SummaryChartEntry> {
    var entries = Lists.newArrayList<SummaryChartEntry>()
    /* in legend order */
    entries.add(new SummaryChartMonetaryEntry('Web.AccountSummary.Financials.Chart.Unbilled',
        UnbilledAmountForAllCurrencies, GWColor.THEME_PROGRESS_UNSTARTED))
    entries.add(new SummaryChartMonetaryEntry('Web.AccountSummary.Financials.Chart.Paid',
        PaidAmountForAllCurrencies, GWColor.THEME_PROGRESS_COMPLETE))
    entries.add(new SummaryChartMonetaryEntry('Web.AccountSummary.Financials.Chart.WrittenOff',
        WrittenOffAmountForAllCurrencies, GWColor.THEME_PROGRESS_ABANDONDED))
    entries.add(new SummaryChartMonetaryEntry('Web.AccountSummary.Financials.Chart.Billed',
        BilledAmountForAllCurrencies, GWColor.THEME_PROGRESS_INPROGRESS))
    entries.add(new SummaryChartMonetaryEntry('Web.AccountSummary.Financials.Chart.PastDue',
        DueAmountForAllCurrencies, GWColor.THEME_PROGRESS_OVERDUE))
    return entries
  }

  // ==== Late Fee Amount ====

  /**
   * The total unsettled amount of all late fee ({@link
   * ChargePatternKey#ACCOUNTLATEFEE AccountLateFee} and
   * {@link ChargePatternKey#POLICYLATEFEE PolicyLateFee}) {@link Charge}s
   * owned by the {@link Account}.
   *
   * @return MonetaryAmount of account unsettled late fees
   */
  override property get UnsettledLateFeesAmount() : MonetaryAmount {
    final var lateFeePatterns =
        {ChargePatternKey.ACCOUNTLATEFEE.get(),
            ChargePatternKey.POLICYLATEFEE.get()}

    final var lateFees = Account.getChargesRelatedToAllCurrencyAccounts(TC_OWNED)
        .where(\charge -> lateFeePatterns.contains(charge.ChargePattern)
            and not(charge.Reversed or charge.Reversal))
        .flatMap(\lateCharge -> lateCharge.InvoiceItems)
        .map(\invoiceItem -> invoiceItem.GrossUnsettledAmount)
    return convertAndSum(lateFees)
  }

  // Amounts for Account-level charges

  /**
   * Returns due amount across all currencies
   *
   * @return MonetaryAmount of account due amounts
   */
  override property get AccountDueAmount() : MonetaryAmount {
    var dueAmounts = _allAccounts.map(\account -> account.AccountDueUnsettledAmount).toTypedArray()
    return convertAndSum(dueAmounts)
  }

  /**
   * Returns delinquent amount across all currencies
   *
   * @return MonetaryAmount of account delinquent amounts
   */
  override property get AccountDelinquentAmount() : MonetaryAmount {
    var delinquentAmounts = _allAccounts.map(\account -> account.RawDelinquentAmount).toTypedArray()
    return convertAndSum(delinquentAmounts)
  }

  /**
   * Returns outstanding amount across all currencies
   *
   * @return MonetaryAmount of account outstanding amounts
   */
  override property get AccountOutstandingAmount() : MonetaryAmount {
    var outstandingAmounts = _allAccounts.map(\account -> account.AccountOutstandingUnsettledAmount).toTypedArray()
    return convertAndSum(outstandingAmounts)
  }

  /**
   * Returns unpaid amount across all currencies
   *
   * @return MonetaryAmount of account unpaid amounts
   */
  override property get AccountUnpaidAmount() : MonetaryAmount {
    var unpaidAmounts = _allAccounts.map(\account -> account.RawUnpaidAmount).toTypedArray()
    return convertAndSum(unpaidAmounts)
  }


  // Aggregate amounts on child policies

  /**
   * Returns unbilled amount across all currencies
   *
   * @return MonetaryAmount of policy unbilled amounts
   */
  override property get PoliciesUnbilledAmount() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.UnbilledUnsettledAmount))
  }

  /**
   * Returns billed amount across all currencies
   *
   * @return MonetaryAmount of policy billed amounts
   */
  override property get PoliciesBilledAmount() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.BilledUnsettledAmount))
  }

  /**
   * Returns due amount across all currencies
   *
   * @return MonetaryAmount of policy due amounts
   */
  override property get PoliciesDueAmount() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.DueUnsettledAmount))
  }

  /**
   * Returns delinquent amount across all currencies
   *
   * @return MonetaryAmount of policy delinquent amounts
   */
  override property get PoliciesDelinquentAmount() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.DelinquentAmount))
  }

  /**
   * Returns outstanding amount across all currencies
   *
   * @return MonetaryAmount of policy oustanding amounts
   */
  override property get PoliciesOutstandingAmount() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.OutstandingUnsettledAmount))
  }

  /**
   * Returns total value across all currencies
   *
   * @return MonetaryAmount of policy total value
   */
  override property get PoliciesTotalValue() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.TotalValue))
  }

  /**
   * Returns paid amount across all currencies
   *
   * @return MonetaryAmount of policy paid amounts
   */
  override property get PoliciesPaidAmount() : MonetaryAmount {
    var policyPeriods = Account.OpenPolicyPeriodsForAllCurrencies
    return convertAndSum(policyPeriods.map(\pp -> pp.PaidAmount))
  }

  /**
   * Returns default unapplied balance across all currencies
   *
   * @return MonetaryAmount of default unapplied balance amounts
   */
  property get DefaultUnappliedFundBalance() : MonetaryAmount {
    var balances = _allAccounts.map(\account -> account.DefaultUnappliedFund.Balance).toTypedArray()
    return convertAndSum(balances)
  }

  /**
   * Returns writeoff expense across all currencies
   *
   * @return MonetaryAmount of writeoff expense amounts
   */
  property get WriteoffExpense() : MonetaryAmount {
    var writeOffExpenses = _allAccounts.map(\account -> account.WriteoffExpense).toTypedArray()
    return convertAndSum(writeOffExpenses)
  }

  private function convertAndSum(amounts : MonetaryAmount[]) : MonetaryAmount {
    if (amounts == null) {
      return 0bd.ofCurrency(Account.Currency)
    }
    return MonetaryAmounts.convertAndSum(amounts, Account.Currency)
  }

  /**
   * The writeoff alert bar should be visible if the writeoff expense is positive and greater than 10% of the total value
   *
   * @return true if the writeoff alert bar should be visible
   */
  property get WriteOffAlertBarVisible() : boolean {
    return WriteoffExpense.IsPositive and WriteoffExpense > (0.1 * Account.TotalValueForAllCurrencies)
  }
}