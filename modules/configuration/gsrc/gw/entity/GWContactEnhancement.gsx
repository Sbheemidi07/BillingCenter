package gw.entity

uses gw.api.modules.rest.framework.v1.permission.RestPermissionUtil

@Export
enhancement GWContactEnhancement : Contact {

  property get RestV1_MaskedTaxId() : String {
    //only show unmasked taxId field on responses if the caller is an internal user or a REST API and has permission "restunmasktaxid"
    if (RestPermissionUtil.hasUnmaskedTaxIdPermission()) {
      return this.TaxID
    } else {
      return this.maskTaxId(this.TaxID)
    }
  }
}
