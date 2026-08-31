package gw.webservice.policycenter.bc5080.coinsurance

uses gw.api.domain.coinsurance.PolicySectionRecord
uses gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo

@Export
enhancement PolicyChangeInfoEnhancementForCoinsurance : PolicyChangeInfo {

  protected function maybeCreateUnattachedPolicySections(period: PolicyPeriod) {
    this.UnattachedPolicySectionInfos.each(\policySectionInfo -> {
      var sectionRecord = new PolicySectionRecord(period, typekey.SectionType.get(policySectionInfo.SectionType), policySectionInfo.FixedID)
      sectionRecord.createOrRetrievePolicySectionForPolicyPeriod()
    })
  }

}
