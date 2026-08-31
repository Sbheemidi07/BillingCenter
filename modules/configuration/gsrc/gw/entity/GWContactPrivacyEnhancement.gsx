package gw.entity

uses gw.api.privacy.EncryptionMaskExpressions
uses entity.Contact

@Export
enhancement GWContactPrivacyEnhancement : Contact {

  function maskTaxId(taxId : String) : String {
    return EncryptionMaskExpressions.maskTaxId(taxId)
  }

}
