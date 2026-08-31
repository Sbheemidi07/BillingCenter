package gw.webservice.policycenter.bc5080

uses gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.ChargeInfo_ChargeCommissionRateOverrideInfos

@Export
@Deprecated(:value="Moved behavior to gw.api.domain.coinsurance.PolicySectionRecord.java, to reduce Gosu footprint", :version="50.9.0")
class BillingInstructionSection {

  @Deprecated(:value="This method is no longer necessary, and has been replaced with the {@link gw.api.domain.coinsurance.PolicySectionRecord} implementation",:version="50.9.0")
  public static function populateSectionType(pci : PolicyChangeInfo, period : PolicyPeriod) {
    var sectionTypes = getAllSectionTypes(pci)
    if (sectionTypes != null) {
      for (sectionType in sectionTypes) {
        if (period.PolicySections == null or not period.PolicySections.hasMatch(\section -> section.SectionType == sectionType)) {
          var newSection = new PolicySection(period.Bundle, period.Currency)
          newSection.SectionType = sectionType
          period.addToPolicySections(newSection)
          addSectionCommissionOverridesForSection(pci, newSection)
        }
      }
    }
  }

  private static function getAllSectionTypes(pci : PolicyChangeInfo) : SectionType[] {
    var biSectionTypes = (pci.ChargeInfos != null and pci.ChargeInfos.HasElements)
        ? pci.ChargeInfos.where(\chargeInfoItem -> chargeInfoItem.SectionType != null).map(\chargeInfoItem -> chargeInfoItem.SectionType).toSet()
        : null
    var sectionTypes = new LinkedList<SectionType>()
    for (sectionType in biSectionTypes) {
      sectionTypes.add(SectionType.get(sectionType))
    }
    return sectionTypes.toTypedArray()
  }

  private static function getSectionCommissionOverridesForSectionType(pci : PolicyChangeInfo, sectionType : SectionType) : List<ChargeInfo_ChargeCommissionRateOverrideInfos> {
    var chargeInfo = pci.ChargeInfos.where(\chargeInfoItem -> sectionType.get(chargeInfoItem.SectionType) == sectionType)
    var chargeCommissionRateOverridesInfo = chargeInfo.HasElements ? chargeInfo.flatMap(\chargeInfoItem -> chargeInfoItem.ChargeCommissionRateOverrideInfos) : null

    return (chargeCommissionRateOverridesInfo != null)
        ? chargeCommissionRateOverridesInfo.where(\elt -> elt.SectionType == sectionType.Code)
        : Collections.emptyList()
  }

  private static function addSectionCommissionOverridesForSection(pci : PolicyChangeInfo, section : PolicySection) {
    var sectionCmsnOverrides = getSectionCommissionOverridesForSectionType(pci, section.SectionType)
    for (sectionCmsnOverride in sectionCmsnOverrides) {
      var newSectionCommissionOverride = new SectionCommissionOverride(section.Bundle, section.Currency)
      newSectionCommissionOverride.Role = PolicyRole.get(sectionCmsnOverride.Role)
      newSectionCommissionOverride.OverrideRate = sectionCmsnOverride.Rate
      section.addToSectionCommissionOverrides(newSectionCommissionOverride)
    }
  }
}