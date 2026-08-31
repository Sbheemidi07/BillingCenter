package gw.webservice.policycenter.bc5080.coinsurance

uses gw.api.domain.coinsurance.AgreementPartyRecord
uses gw.api.domain.coinsurance.PolicyPeriodCIAgreementRecord
uses gw.api.domain.coinsurance.PolicyPeriodLayerRecord
uses gw.api.domain.coinsurance.PolicySectionRecord
uses gw.api.locale.DisplayKey
uses gw.api.webservice.exception.SOAPServerException
uses gw.pl.currency.MonetaryAmount
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.BillingInstructionInfo_ChargeInfos
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.IssuePolicyInfo_CoinsuranceAgreementInfos
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.IssuePolicyInfo_RiskLayerInfos
uses gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo

@Export
enhancement IssuePolicyInfoEnhancementForCoinsurance: IssuePolicyInfo {

  property get InstructionForCoinsuranceAgreement(): boolean {
    return this.CoinsuranceAgreementInfos.HasElements
  }

  property get InstructionForRiskLayer(): boolean {
    return this.RiskLayerInfos.HasElements
  }

  /**
   * Process a billing instruction aware of the possibility that we may need to loop across coinsurance & layering records,
   * creating separate policy periods for each agreement and/or layer
   * @param billingInstructionSupplier the method to execute for each policy period to be created
   * @return the new policy period billing instruction for the primary/default policy period in the coinsurance & layering groupings
   */
  function processNewPeriodBICoinsuranceAware(final billingInstructionSupplier: block(): NewPlcyPeriodBI): NewPlcyPeriodBI {
    //persist copies of all the properties we will need to change by each billing instruction instance
    var allRiskLayers = this.RiskLayerInfos.copy()
    var allCIAgreements = this.CoinsuranceAgreementInfos.copy()
    var allChargeInfos = this.ChargeInfos.copy()
    var primarySettlementCurrency = this.Currency
    var basePriorPolicyNumber = (this typeis RenewalInfo) ? this.PolicyNumberToFind : null

    //first handle all of the charges that aren't associated with any agreement or risk layer
    //If there aren't any, then we'll just create an empty policy period as the "primary"
    updateInfoObjectForDefaultPolicyPeriod(allChargeInfos)
    var defaultNewPeriodBI = billingInstructionSupplier()
    var defaultPolicyPeriod = defaultNewPeriodBI.NewPolicyPeriod
    //set the currency back to the primary settlement currency, because this may have been a multicurrency BI
    this.Currency = primarySettlementCurrency
    //now create the policy period programs, if needed
    var bundle = defaultPolicyPeriod.Bundle
    if (allCIAgreements.HasElements) {
      var grouping = defaultPolicyPeriod.createOrRetrieveCoinsuranceGrouping()
      if (grouping.Bundle == null or grouping.Bundle.ReadOnly) {
        grouping = bundle.add(grouping)
      }
    }
    if (allRiskLayers.HasElements) {
      var tower = defaultPolicyPeriod.createOrRetrieveRiskTowerGrouping()
      if (tower.Bundle == null or tower.Bundle.ReadOnly) {
        tower = bundle.add(tower)
      }
    }

    //now process each of the coinsurance agreements and risk layers into their own distinct policy periods
    for (ciAgreement in allCIAgreements) {
      updateInfoObjectForIndividualCoinsuranceAgreement(ciAgreement, allChargeInfos, basePriorPolicyNumber)
      billingInstructionSupplier()
      //reset defaults
      this.setPolicyNumber(ciAgreement.BasePolicyNumber)
      if (this typeis RenewalInfo) {
        this.setPriorPolicyNumber(basePriorPolicyNumber)
      }
      this.Currency = primarySettlementCurrency
    }
    for (riskLayer in allRiskLayers) {
      updateInfoObjectForIndividualRiskLayer(riskLayer, allChargeInfos, basePriorPolicyNumber)
      billingInstructionSupplier()
      //reset defaults
      this.setPolicyNumber(riskLayer.BasePolicyNumber)
      if (this typeis RenewalInfo) {
        this.setPriorPolicyNumber(basePriorPolicyNumber)
      }
      this.Currency = primarySettlementCurrency
    }

    return defaultNewPeriodBI
  }

  /**
   * Potentially create coinsurance or layering records if this instruction is for the main policy period in the currency group
   * @param period the policy period for which to create the new program record
   */
  protected function maybeCreatePolicyPeriodProgramRecords(period: PolicyPeriod) {
    if (period.isMainPolicyPeriodInCurrencyGroup()) {
      if (this.InstructionForCoinsuranceAgreement) {
        maybeCreateCoinsuranceAgreementRecords(period)
      } else if (this.InstructionForRiskLayer) {
        maybeCreateRiskLayerRecords(period)
      }
    }
  }

  protected function isRenewalOrRewriteBIForCoinsuranceOrLayering(periodBI : NewPlcyPeriodBI): boolean {
    return (periodBI typeis Renewal or periodBI typeis NewRenewal or periodBI typeis Rewrite) and (this.InstructionForCoinsuranceAgreement or this.InstructionForRiskLayer)
  }

  internal function updateInfoObjectForDefaultPolicyPeriod(allChargeInfos : List<BillingInstructionInfo_ChargeInfos>) {
    //update the agreement info array to remove all records
    this.setCoinsuranceAgreementInfos({})

    //update the risk layer info array to remove all records
    this.setRiskLayerInfos({})

    //filter the charges to those unassociated with any agreement or risk layer
    this.setChargeInfos(allChargeInfos.where(\cInfo -> cInfo.CIAgreementFixedID == null and cInfo.LayerFixedID == null))
  }


  internal function updateInfoObjectForIndividualCoinsuranceAgreement(ciAgreementInfo : IssuePolicyInfo_CoinsuranceAgreementInfos,
                                                                      allChargeInfos : List<BillingInstructionInfo_ChargeInfos>,
                                                                      basePriorPolicyNumber: String) {
    //make sure we don't process unattached policy sections
    this.setUnattachedPolicySectionInfos({})
    //or risk layers
    this.setRiskLayerInfos({})

    //update the agreement info array to include just this record
    this.setCoinsuranceAgreementInfos({ciAgreementInfo})

    //set the policy number to include the suffix
    this.setPolicyNumber(ciAgreementInfo.BasePolicyNumber.concat("-").concat(ciAgreementInfo.PolicyNumberSuffix))
    if (this typeis RenewalInfo) {
      this.setPriorPolicyNumber(basePriorPolicyNumber.concat("-").concat(ciAgreementInfo.PolicyNumberSuffix))
    }

    //filter the charges for just this agreement
    this.setChargeInfos(allChargeInfos.where(\cInfo -> cInfo.CIAgreementFixedID == ciAgreementInfo.FixedID))
  }

  internal function updateInfoObjectForIndividualRiskLayer(riskLayerInfo : IssuePolicyInfo_RiskLayerInfos,
                                                           allChargeInfos : List<BillingInstructionInfo_ChargeInfos>,
                                                           basePriorPolicyNumber: String) {
    //make sure we don't process unattached policy sections
    this.setUnattachedPolicySectionInfos({})
    //or CI agreements
    this.setCoinsuranceAgreementInfos({})

    //update the risk layer info array to include just this record
    this.setRiskLayerInfos({riskLayerInfo})

    //set the policy number to include the suffix
    this.setPolicyNumber(riskLayerInfo.BasePolicyNumber.concat("-").concat(riskLayerInfo.PolicyNumberSuffix))
    if (this typeis RenewalInfo) {
      this.setPriorPolicyNumber(basePriorPolicyNumber.concat("-").concat(riskLayerInfo.PolicyNumberSuffix))
    }

    //filter the charges for just this risk layer
    this.setChargeInfos(allChargeInfos.where(\cInfo -> cInfo.LayerFixedID == riskLayerInfo.FixedID))
  }

  internal function maybeCreateCoinsuranceAgreementRecords(period: PolicyPeriod) {
    var agreementInfos = this.CoinsuranceAgreementInfos
    if (agreementInfos.Count > 1) {
      throw new SOAPServerException(DisplayKey.get("Webservice.Error.Coinsurance.MultipleAgreementRecords", this.PCPolicyPublicID))
    }

    if (agreementInfos.HasElements and this.RiskLayerInfos.HasElements) {
      throw new SOAPServerException(DisplayKey.get("Webservice.Error.Coinsurance.AgreementAndRiskLayerRecords", this.PCPolicyPublicID))
    }

    agreementInfos.each(\agreementInfo -> {
      var policyPeriodCIGrouping = this.findExistingRelatedCoinsuranceGroupingInBundle(period.Bundle, agreementInfo.BasePolicyNumber)
      var agreementSectionRecords = agreementInfo.SectionInfos.map(\sectionInfo ->
          new PolicySectionRecord(period, SectionType.get(sectionInfo.SectionType), sectionInfo.FixedID)
      ).toTypedArray()
      var agreementPartyRecords = agreementInfo.PartyInfos.map(\partyInfo ->
          new AgreementPartyRecord(partyInfo.FixedID, partyInfo.Share,
              CoinsuranceRole.get(partyInfo.Role), partyInfo.PartyCodeId, partyInfo.OurParty, partyInfo.OverridingChargePayerCodeId)
      ).toTypedArray()
      var agreementRecord = new PolicyPeriodCIAgreementRecord(period, agreementInfo.PolicyNumberSuffix,
          agreementInfo.LeadersFee, agreementInfo.OurShare,
          CoinsuranceRole.get(agreementInfo.OurRole), CoinsuranceModel.get(agreementInfo.Model),
          agreementSectionRecords, agreementPartyRecords, agreementInfo.FixedID)
      agreementRecord.createOrRetrieveCoinsuranceAgreementForPolicyPeriod(policyPeriodCIGrouping)
    })
  }

  internal function maybeCreateRiskLayerRecords(period: PolicyPeriod) {
    var layerInfos = this.RiskLayerInfos
    if (layerInfos.Count > 1) {
      throw new SOAPServerException(DisplayKey.get("Webservice.Error.Coinsurance.MultipleRiskLayerRecords", this.PCPolicyPublicID))
    }

    if (layerInfos.HasElements and this.CoinsuranceAgreementInfos.HasElements) {
      throw new SOAPServerException(DisplayKey.get("Webservice.Error.Coinsurance.AgreementAndRiskLayerRecords", this.PCPolicyPublicID))
    }

    layerInfos.each(\layerInfo -> {
      var policyPeriodTowerGrouping = this.findExistingRelatedTowerGroupingInBundle(period.Bundle, layerInfo.BasePolicyNumber)
      var layerSectionRecords = layerInfo.SectionInfos.map(\sectionInfo ->
          new PolicySectionRecord(period, SectionType.get(sectionInfo.SectionType), sectionInfo.FixedID)
      ).toTypedArray()
      var layerPartyRecords = layerInfo.PartyInfos.map(\partyInfo ->
          new AgreementPartyRecord(partyInfo.FixedID, partyInfo.Share,
              CoinsuranceRole.get(partyInfo.Role), partyInfo.PartyCodeId, partyInfo.OurParty, partyInfo.OverridingChargePayerCodeId)
      ).toTypedArray()
      var agreementRecord = new PolicyPeriodLayerRecord(period, layerInfo.PolicyNumberSuffix,
          layerInfo.LeadersFee, layerInfo.OurShare,
          CoinsuranceRole.get(layerInfo.OurRole), CoinsuranceModel.get(layerInfo.Model),
          layerSectionRecords, layerPartyRecords, layerInfo.FixedID,
          layerInfo.TowerFixedID,
          new MonetaryAmount(layerInfo.Limit), new MonetaryAmount(layerInfo.Excess),
          layerInfo.Coinsured)

      var policyPeriodTower = policyPeriodTowerGrouping.PolicyPeriodTowers
          .firstWhere(\tower -> tower.TowerFixedID == layerInfo.TowerFixedID)
      if (policyPeriodTower == null) {
        policyPeriodTower = new PolicyPeriodTower(period.Bundle)
        policyPeriodTower.setTowerGrouping(policyPeriodTowerGrouping)
      }
      agreementRecord.createOrRetrieveRiskLayerForPolicyPeriod(policyPeriodTower)
    })
  }

}
