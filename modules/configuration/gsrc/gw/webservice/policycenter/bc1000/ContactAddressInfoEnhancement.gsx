package gw.webservice.policycenter.bc1000

uses gw.webservice.policycenter.bc1000.entity.types.complex.ContactAddressInfo

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement ContactAddressInfoEnhancement : ContactAddressInfo {
  function toContactAddress() : ContactAddress {
    var contactAddress = new ContactAddress()
    contactAddress.AddressBookUID = this.AddressBookUID
    contactAddress.Address = this.Address.$TypeInstance.toAddress()
    return contactAddress
  }
}