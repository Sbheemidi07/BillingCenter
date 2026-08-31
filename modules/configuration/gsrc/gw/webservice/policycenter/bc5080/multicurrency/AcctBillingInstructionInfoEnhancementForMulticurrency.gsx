package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.AcctBillingInstructionInfo_ChargeInfos
uses gw.webservice.policycenter.bc5080.entity.types.complex.AcctBillingInstructionInfo

uses java.util.function.Supplier

@Export
enhancement AcctBillingInstructionInfoEnhancementForMulticurrency : AcctBillingInstructionInfo {

  property get IsMulticurrencyBillingInstruction(): boolean {
    var chargesToCurrencyMap = this.ChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    if (chargesToCurrencyMap == null or chargesToCurrencyMap.Keys.Empty) {
      return false
    }

    return chargesToCurrencyMap.Keys.Count > 1 or chargesToCurrencyMap.Keys.single() != this.CurrencyValue
  }

  protected function createAndExecutePrimaryBIMulticurrencyAware(final primaryBISupplier: Supplier<AcctBillingInstruction>,
                                                                 final allChargeInfos: List<AcctBillingInstructionInfo_ChargeInfos>): AcctBillingInstruction {
    //partition all of the ChargeInfos by currency so we can loop through and create a BI for each currency code found
    var chargesToCurrencyMap = allChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    //first we need to create the policy period for the primary currency
    //if there are ChargeInfos for that currency, use them; otherwise just create an empty policy period
    var chargeInfosForPrimaryCurrency = chargesToCurrencyMap.get(this.CurrencyValue)
    if (chargeInfosForPrimaryCurrency != null and chargeInfosForPrimaryCurrency.HasElements) {
      this.setChargeInfos(chargeInfosForPrimaryCurrency)
    } else {
      this.setChargeInfos({})
    }
    return primaryBISupplier.get()
  }

  protected function createAndExecuteSecondaryBIsMulticurrencyAware(final secondaryBISupplier: Supplier<AcctBillingInstruction>,
                                                                    final allChargeInfos: List<AcctBillingInstructionInfo_ChargeInfos>) {
    //partition all of the ChargeInfos by currency so we can loop through and create a BI for each currency code found, other than the primary currency
    var chargesToCurrencyMap = allChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    //now filter the remaining ChargeInfos by everything but the primary currency and execute one at a time
    chargesToCurrencyMap.retainWhereKeys(\currency -> currency != this.CurrencyValue)
    chargesToCurrencyMap.eachKeyAndValue(\currency, chargeInfosForCurrencyCode -> {
      //need to set the correct currency and charge infos for each instruction, to respect currency silos
      this.setCurrency(currency.Code)
      this.setChargeInfos(chargeInfosForCurrencyCode)
      secondaryBISupplier.get()
    })
  }

}
