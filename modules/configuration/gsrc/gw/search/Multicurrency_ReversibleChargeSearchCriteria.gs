package gw.search

uses gw.api.database.Query
uses gw.api.database.Relop
uses gw.pl.persistence.core.Key

/**
 * Search criteria for reversible Charges
 */
@Export
class Multicurrency_ReversibleChargeSearchCriteria extends ReversibleChargeSearchCriteria {

  static function initializeSearchCriteria(accountID : Key) : Multicurrency_ReversibleChargeSearchCriteria {
    var criteria = new Multicurrency_ReversibleChargeSearchCriteria()
    criteria.Account = Query.make(Account).compare("ID", Relop.Equals, accountID).select().AtMostOneRow
    criteria.Currency = criteria.Account.Currency
    return criteria
  }

  function getAmountFieldCurrency(accountEditable : boolean) : Currency {
    if (accountEditable) {
      return SearchHelper.getDefaultCurrencyIfNull(Currency)
    }
    return Account.Currency
  }

  override property set Currency(currency : Currency) {
    super.Currency = currency
    MinAmount = null
    MaxAmount = null
  }

}