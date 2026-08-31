package gw.search

uses com.google.common.base.Preconditions
uses gw.api.database.IQueryBeanResult
uses gw.api.database.Query
uses gw.api.database.QuerySelectColumns
uses gw.api.database.Relop
uses gw.api.path.Paths

@Export
class Multicurrency_InvoiceItemSearchCriteria extends InvoiceItemSearchCriteria {
  var _currency : Currency as SearchCurrency

  /**
   * @param distForItems The Distribution that we intend to add the returned invoice items to.
   *                     Passed in for the purpose of filtering out items that are already on the dist
   * @return An IQueryBeanResult of InvoiceItem beans.
   */
  override function performSearch(distForItems : BaseDist) : IQueryBeanResult<InvoiceItem> {
    Preconditions.checkArgument((PayingAccount == null and PayingProducer != null) or (PayingAccount != null and PayingProducer == null))
    var query = populateQueryFromCriteria(distForItems)
    filterForCurrency(query)

    if (OwnerAccount == null) {
      return query.select()
    }
    var unionQuery = filterForOwner(\-> populateQueryFromCriteria(distForItems))
    return unionQuery.select()
        .orderBy(QuerySelectColumns.path(Paths.make(InvoiceItem#PolicyPeriod, entity.PolicyPeriod#PolicyNumberLong)))
        .thenBy(QuerySelectColumns.path(Paths.make(InvoiceItem#Invoice, Invoice#EventDate))) as IQueryBeanResult<InvoiceItem>
  }

  private function filterForCurrency(query : Query<InvoiceItem>) {
    if (SearchCurrency != null) {
      query.compare(InvoiceItem#Currency, Relop.Equals, SearchCurrency)
    }
  }

  override function filterForPolicyPeriod(query : Query) {
    if (PayingProducer != null and _policyPeriods != null) {
      query.compareIn(InvoiceItem#PolicyPeriod, _policyPeriods)
    } else if (PolicyPeriod != null) {
      var policyNumberToSearch = processPolicyPeriodNumber()
      var policyPeriodTable = query.join(InvoiceItem#PolicyPeriod)
      policyPeriodTable.startsWith(entity.PolicyPeriod#PolicyNumberLong, policyNumberToSearch, true)
    }
  }

  private function processPolicyPeriodNumber() : String {
    if (PolicyPeriod == null) {
      return null;
    }
    if (SearchCurrency == null) {
      return PolicyPeriod
    }
    if (PolicyPeriod.matches(".*-[0-9]+$")) {
      var lastIndexOfDash = PolicyPeriod.lastIndexOf("-")
      var termNumber = PolicyPeriod.substring(lastIndexOfDash + 1, PolicyPeriod.length)
      return PolicyPeriod.substring(0, lastIndexOfDash + 1)
          .concat(SearchCurrency.Code)
          .concat("-")
          .concat(termNumber)
    }
    return PolicyPeriod
  }

}