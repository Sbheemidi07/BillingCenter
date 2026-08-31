package gw.webservice.policycenter.bc5080.coinsurance

uses gw.api.locale.DisplayKey
uses gw.api.webservice.exception.SOAPServerException
uses gw.pl.persistence.core.Bundle
uses gw.webservice.policycenter.bc5080.entity.types.complex.BillingInstructionInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo

@Export
enhancement BillingInstructionInfoEnhancementForCoinsurance : BillingInstructionInfo {

  /**
   * Process a billing instruction aware of the possibility that we may need to loop across coinsurance & layering records,
   * assuming the existence of separate policy periods for each agreement and/or layer
   * @param billingInstructionSupplier the method to execute for each policy period
   * @return the existing policy period billing instruction for the primary/default policy period in the coinsurance & layering groupings
   */
  function processExistingPeriodBICoinsuranceAware(final billingInstructionSupplier: block(): ExistingPlcyPeriodBI): ExistingPlcyPeriodBI {
    if (this typeis IssuePolicyInfo) {
      throw new SOAPServerException(DisplayKey.get("Webservice.Error.Coinsurance.InvalidBillingInstructionType", typeof this, this.PCPolicyPublicID))
    }

    var allChargeInfos = this.ChargeInfos.copy()
    var defaultPolicyNumber = this.PolicyNumber
    this.setChargeInfos(allChargeInfos.where(\cInfo -> cInfo.CIAgreementFixedID == null and cInfo.LayerFixedID == null))
    var defaultInstruction = billingInstructionSupplier()

    var chargeInfosByCIAgreement = allChargeInfos.where(\cInfo -> cInfo.CIAgreementFixedID != null).partition(\cInfo -> cInfo.CIAgreementFixedID)
    chargeInfosByCIAgreement.eachKeyAndValue(\agreementFixedID, agreementInfos -> {
      this.setChargeInfos(agreementInfos)
      var agreementFromFixedID = defaultInstruction.AssociatedPolicyPeriod.createOrRetrieveCoinsuranceGrouping()
          .PolicyPeriodCIAgreements.singleWhere(\agreement -> agreement.AgreementFixedID == agreementFixedID)
      this.PolicyNumber = defaultPolicyNumber.concat("-").concat(agreementFromFixedID.PolicyNumberSuffix)
      billingInstructionSupplier()
    })

    var chargeInfosByRiskLayer = allChargeInfos.where(\cInfo -> cInfo.LayerFixedID != null).partition(\cInfo -> cInfo.LayerFixedID)
    chargeInfosByRiskLayer.eachKeyAndValue(\layerFixedID, layerInfos -> {
      this.setChargeInfos(layerInfos)
      var riskTowerGrouping = defaultInstruction.AssociatedPolicyPeriod.PolicyPeriodTowerGrouping
      var riskLayerFromFixedID = riskTowerGrouping.PolicyPeriodTowers
          .flatMap(\tower -> tower.PolicyPeriodLayers).toSet()
          .singleWhere(\agreement -> agreement.LayerFixedID == layerFixedID)
      this.PolicyNumber = defaultPolicyNumber.concat("-").concat(riskLayerFromFixedID.PolicyNumberSuffix)
      billingInstructionSupplier()
    })

    return defaultInstruction
  }

  /**
   * Given a base policy number on which to search, find an existing coinsurance grouping in the provided bundle,
   * if such a grouping exists at all
   * @param currentBundle the transaction bundle in which to search
   * @param basePolicyNumber the base policy number by which to search
   * @return the existing coinsurance grouping, or NULL if no such grouping exists
   */
  function findExistingRelatedCoinsuranceGroupingInBundle(currentBundle: Bundle, basePolicyNumber: String): PolicyPeriodCIGrouping {
    if (this.PCPolicyPublicID != null) {
      var existingProgramByPublicID = currentBundle.getBeansByRootType(PolicyPeriodCIGrouping)
          .whereTypeIs(PolicyPeriodCIGrouping)
          .firstWhere(\grouping -> not grouping.Retired and grouping.MainPolicyPeriod != null
              and grouping.MainPolicyPeriod.Policy.PCPublicID == this.PCPolicyPublicID
              and grouping.MainPolicyPeriod.TermNumber == this.TermNumber)
      return existingProgramByPublicID
    }

    var existingProgramByPolicyNumber = currentBundle.getBeansByRootType(PolicyPeriodCIGrouping)
        .whereTypeIs(PolicyPeriodCIGrouping)
        .firstWhere(\grouping -> grouping.MainPolicyPeriod != null
            and grouping.MainPolicyPeriod.PolicyNumber == basePolicyNumber
            and grouping.MainPolicyPeriod.TermNumber == this.TermNumber)
    return existingProgramByPolicyNumber
  }

  /**
   * Given a base policy number on which to search, find an existing risk tower grouping in the provided bundle,
   * if such a tower grouping exists at all
   * @param currentBundle the transaction bundle in which to search
   * @param basePolicyNumber the base policy number by which to search
   * @return the existing risk tower grouping, or NULL if no such grouping exists
   */
  function findExistingRelatedTowerGroupingInBundle(currentBundle: Bundle, basePolicyNumber: String): PolicyPeriodTowerGrouping {
    if (this.PCPolicyPublicID != null) {
      var existingProgramByPublicID = currentBundle.getBeansByRootType(PolicyPeriodTowerGrouping)
          .whereTypeIs(PolicyPeriodTowerGrouping)
          .firstWhere(\towerGrouping -> not towerGrouping.Retired and towerGrouping.MainPolicyPeriod != null
              and towerGrouping.MainPolicyPeriod.Policy.PCPublicID == this.PCPolicyPublicID
              and towerGrouping.MainPolicyPeriod.TermNumber == this.TermNumber)
      return existingProgramByPublicID
    }

    var existingProgramByPolicyNumber = currentBundle.getBeansByRootType(PolicyPeriodTowerGrouping)
        .whereTypeIs(PolicyPeriodTowerGrouping)
        .firstWhere(\towerGrouping -> towerGrouping.MainPolicyPeriod != null
            and towerGrouping.MainPolicyPeriod.PolicyNumber == basePolicyNumber
            and towerGrouping.MainPolicyPeriod.TermNumber == this.TermNumber)
    return existingProgramByPolicyNumber
  }

}
