package gw.webservice.policycenter.bc1000

uses gw.webservice.policycenter.bc1000.entity.types.complex.AddressInfo
uses entity.Address

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement AddressInfoEnhancement : AddressInfo {
  function toAddress() : Address {
    var address = new Address()
    address.AddressBookUID = this.AddressBookUID
    address.AddressLine1 = this.AddressLine1
    address.AddressLine1Kanji = this.AddressLine1Kanji
    address.AddressLine2 = this.AddressLine2
    address.AddressLine2Kanji = this.AddressLine2Kanji
    address.City = this.City
    address.CityKanji = this.CityKanji
    address.State = State.get(this.State)
    address.PostalCode = this.PostalCode
    address.Country = Country.get(this.Country)
    address.CEDEX= this.CEDEX
    address.CEDEXBureau = this.CEDEXBureau
    return address
  }
}
