package gw.webservice.policycenter.bc5080.multicurrency

uses gw.api.locale.DisplayKey
uses gw.webservice.policycenter.bc5080.entity.types.complex.CollateralInfo

@Export
enhancement CollateralInfoEnhancementForMulticurrency : CollateralInfo {

  protected function validateCollateralInstructionForSingleCurrency() {
    var partitionedChargeInfos = this.ChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    if (partitionedChargeInfos != null and partitionedChargeInfos.Keys != null and partitionedChargeInfos.Keys.Count > 1) {
      throw new IllegalStateException(DisplayKey.get("Webservice.Error.MulticurrencyInstructionNotSupported"))
    }
  }
}
