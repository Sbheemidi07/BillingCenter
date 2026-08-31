package gw.rest.ext.bc.billing.v1.account

uses gw.account.AccountFinancialHelper
uses gw.pl.currency.MonetaryAmount
uses gw.rest.core.bc.billing.v1.account.IAccountRestExtensions

@Export
class AccountRestExtensionsImpl implements IAccountRestExtensions {

  override function getLateFees(account : Account) : MonetaryAmount {
    return AccountFinancialHelper.calculateLateFees(account)
  }
}