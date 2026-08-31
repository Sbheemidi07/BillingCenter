package gw.webservice.policycenter.bc5080.multicurrency

uses gw.api.locale.DisplayKey
uses gw.api.webservice.exception.SOAPException
uses gw.transaction.ChargePatternHelper
uses gw.webservice.policycenter.bc5080.entity.types.complex.PolicyPeriodGeneralInfo

@Export
enhancement PolicyPeriodGeneralInfoEnhancementForMulticurrency : PolicyPeriodGeneralInfo {

  function executeGeneralBISupplierMulticurrencyAware(): General {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> executedGeneralBISupplierMulticurrencyAware(periodForCurrency), false) as General
    }

    return this.executedGeneralBISupplier()
  }

  function executedGeneralBISupplierMulticurrencyAware(periodForCurrency: PolicyPeriod): General {
    validateChargeCategory()
    var bi = createGeneralBI(periodForCurrency)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  private function validateChargeCategory() {
    for (info in this.ChargeInfos) {
      var chargeCategory = ChargePatternHelper.getChargePattern(info.$TypeInstance.ChargePatternCode).Category
      if (chargeCategory != ChargeCategory.TC_FEE and chargeCategory != ChargeCategory.TC_GENERAL) {
        throw new SOAPException(DisplayKey.get("Webservice.Error.GeneralChargeCanBeOnlyOfCategoryFeeOrGeneral"))
      }
    }
  }

  private function createGeneralBI(associatedPolicyPeriod: PolicyPeriod) : General {
    this.throwBadIdentifierExceptionIfPolicyPeriodIsNull(associatedPolicyPeriod)
    var bi = new General(associatedPolicyPeriod.Currency)
    bi.AssociatedPolicyPeriod = associatedPolicyPeriod
    return bi
  }

}
