package libraries

uses gw.api.database.DBFunction
uses gw.api.database.Query
uses gw.api.database.QuerySelectColumns
uses gw.api.upgrade.Coercions
uses gw.bc.archive.ImpactedByArchiving

@Export
enhancement Multicurrency_PolicyPeriodExt : PolicyPeriod {
  @ImpactedByArchiving
  function getPaymentDueDateToAvoidDelinquencyOnForAllCurrencies(date : Date) : Date {
    var dueInvoice = getMostRecentPastDueInvoiceAsOfForAllCurrencies(date)
    if (dueInvoice != null) {
      return dueInvoice.PaymentDueDate
    }
    return null
  }

  /**
   * The most recent {@link Invoice} where the {@link Invoice#PaymentDueDate
   * PaymentDueDate} is "date" or before.
   */
  @ImpactedByArchiving
  function getMostRecentPastDueInvoiceAsOfForAllCurrencies(date : Date) : Invoice {
    final var itemQuery = Query.make(InvoiceItem)
    itemQuery.compareIn(InvoiceItem#PolicyPeriod, this.PolicyPeriodsForAllCurrencies)
    final var invoiceQuery = Query.make<Invoice>(Invoice)
    invoiceQuery.subselect(Invoice#ID, CompareIn, itemQuery, InvoiceItem#Invoice)
    invoiceQuery.compare(Invoice#PaymentDueDate, LessThanOrEquals, date)
    var min = invoiceQuery.select({QuerySelectColumns.dbFunction(
        DBFunction.Max(invoiceQuery.getColumnRef(Invoice#EventDate.PropertyInfo.Name)))})
    invoiceQuery
        .compare(Invoice#EventDate, Equals, Coercions.makeDateFrom(min.AtMostOneRow.getColumn(0)))
    return invoiceQuery.select().FirstResult
  }

  function getDelinquencyReasonsForAllCurrencies(): String {
    var policyPeriods = this.PolicyPeriodsForAllCurrencies
    var activeDelProcesses = policyPeriods.flatMap(\pp -> pp.ActiveDelinquencyProcesses)
    return activeDelProcesses.reduce("", \q, t -> {
      var currentReason = t.Reason.DisplayName
      if (not q.contains(currentReason)) {
        return q + (q == "" ? "" : ", ") + currentReason
      }
      return q
    })
  }
}
