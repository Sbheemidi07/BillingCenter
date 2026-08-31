package gw.account

uses gw.api.database.DBFunction
uses gw.api.database.Query
uses gw.api.database.QuerySelectColumns
uses gw.api.upgrade.Coercions

/**
 * Multicurrency enhancement to account entity
 */
@Export
enhancement Multicurrency_AccountEnhancement : Account {
  /**
   * Gets unapplied funds across all currency splinters
   *
   * @return all unapplied funds across all currency splinters
   */
  property get UnappliedFundsSortedByDisplayNameForAllCurrencies() : List<UnappliedFund> {
    var currencyAccount = this.AllAssociatedAccounts
    var result = new ArrayList<UnappliedFund>()
    currencyAccount.each(\acct -> result.addAll(acct.UnappliedFundsSortedByDisplayName))
    return result
  }

  /**
   * Gets the payment due date where a payment must be received to avoid delinquency by the target date
   *
   * @param date target date to determine payment due date from
   * @return payment due date to avoid delinquency
   */
  function getPaymentDueDateToAvoidDelinquencyOnForAllCurrencies(date : Date) : Date {
    var dueInvoice = getMostRecentPastDueInvoiceAsOfForAllCurrencies(date)
    if (dueInvoice != null) {
      return dueInvoice.PaymentDueDate
    } else {
      return null
    }
  }

  /**
   * Gets the most recent past due invoice before the target date for all currency splinters
   *
   * @param date to set the bound for past due invoices
   * @return Invoice that is past due before the target date
   */
  function getMostRecentPastDueInvoiceAsOfForAllCurrencies(date : Date) : Invoice {
    final var invoiceQuery = Query.make<Invoice>(AccountInvoice)
    invoiceQuery.compareIn(AccountInvoice#Account, this.AllAssociatedAccounts)
    invoiceQuery.compare(AccountInvoice#PaymentDueDate, LessThanOrEquals, date)
    var min = invoiceQuery.select({QuerySelectColumns.dbFunction(
        DBFunction.Max(invoiceQuery.getColumnRef(AccountInvoice#EventDate.PropertyInfo.Name)))})
    invoiceQuery
        .compare(AccountInvoice#EventDate, Equals, Coercions.makeDateFrom(min.AtMostOneRow.getColumn(0)))
    return invoiceQuery.select().FirstResult
  }

  /**
   * Returns a formatted string concatenating the delinquency reasons for all currency splinters
   *
   * @return String of all delinquency reasons
   */
  property get DelinquencyReasonsForAllCurrencies() : String {
    var reasons : LinkedHashSet<String> = {}
    for (var account in this.AllAssociatedAccounts) {
      for (var process in account.ActiveDelinquencyProcesses) {
        var reason = process.Reason.DisplayName
        if (not reasons.contains(reason)) {
          reasons.add(reason)
        }
      }
    }
    return reasons.join(",")
  }


}
