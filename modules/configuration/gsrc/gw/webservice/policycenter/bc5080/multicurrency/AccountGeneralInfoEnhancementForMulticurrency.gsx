package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.entity.types.complex.AccountGeneralInfo

@Export
enhancement AccountGeneralInfoEnhancementForMulticurrency : AccountGeneralInfo {

  function executeGeneralBIMulticurrencyAware(): AccountGeneral {
    if (this.IsMulticurrencyBillingInstruction) {
      //we need to track the primary billing instruction and its currency value...
      //...as we'll be modifying values on this info object to recursively call executedAccountGeneralBISupplierSingleCurrency()...
      //...for each currency in the ChargeInfos array
      var allChargeInfos = this.ChargeInfos.copy()
      var primaryBI = this.createAndExecutePrimaryBIMulticurrencyAware(\ -> this.executedAccountGeneralBISupplier(), allChargeInfos) as AccountGeneral
      //now that we've executed the primary BI we can do the same for all the other currencies
      this.createAndExecuteSecondaryBIsMulticurrencyAware(\ -> this.executedAccountGeneralBISupplier(), allChargeInfos)
      //return the primary BI since the BillingAPI expects that to be the one returned
      return primaryBI
    }

    return this.executedAccountGeneralBISupplier()
  }

}
