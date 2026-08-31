package gw.webservice.policycenter.bc5080.multicurrency

uses gw.pl.currency.MonetaryAmount
uses gw.webservice.policycenter.bc5080.entity.types.complex.ChargeInfo
uses typekey.Currency

@Export
enhancement ChargeInfoEnhancementForMulticurrency : ChargeInfo {

  property get CurrencyValue(): Currency {
    return new MonetaryAmount(this.Amount).Currency
  }
}
