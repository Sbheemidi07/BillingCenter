package gw.search

uses gw.api.database.Query
uses gw.api.database.Relop
uses gw.pl.persistence.core.Key

@Export
class Multicurrency_WriteoffSearchCriteria extends WriteoffSearchCriteria {

  construct(account : Account) {
    super(account)
  }

  public static function initializeWriteoffSearchCriteria(accountID : Key) : Multicurrency_WriteoffSearchCriteria {
    var account =  Query.make(Account)
        .compare("ID", Relop.Equals, accountID)
        .select()
        .AtMostOneRow
    return new Multicurrency_WriteoffSearchCriteria(account)
  }


}