package gw.plugin.contact.ab1000

uses wsi.remote.gw.webservice.ab.ab1000.abcontactapi.anonymous.types.complex.ABContactAPISearchCriteria_Tags
uses wsi.remote.gw.webservice.ab.ab1000.abcontactapi.types.complex.ABContactAPIAddressSearch
uses wsi.remote.gw.webservice.ab.ab1000.abcontactapi.types.complex.ABContactAPISearchCriteria

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement ABContactSearchCriteriaInfoEnhancement : ABContactAPISearchCriteria {
  function sync(searchCriteria : ContactSearchCriteria){
    var isPerson =  gw.api.util.TypeUtil.isNominallyOrStructurallyAssignable(Person.Type, searchCriteria.ContactIntrinsicType)
    this.ContactType = isPerson ? "ABPerson" : "ABCompany"
    this.FirstName = searchCriteria.FirstName
    this.FirstNameKanji = searchCriteria.FirstNameKanji
    this.Keyword = searchCriteria.Keyword
    this.KeywordKanji = searchCriteria.KeywordKanji
    this.TaxID = searchCriteria.TaxID
    this.OrganizationName = searchCriteria.OrganizationName
    var address = new ABContactAPIAddressSearch()
    address.City = searchCriteria.Address.City
    address.CityKanji = searchCriteria.Address.CityKanji
    address.State = searchCriteria.Address.State.Code
    address.PostalCode = searchCriteria.Address.PostalCode
    address.Country = searchCriteria.Address.Country.Code
    this.Address.$TypeInstance = address
    this.Tags.$TypeInstance = new ABContactAPISearchCriteria_Tags()
    this.Tags.Entry.add(ContactTagType.TC_CLIENT.Code)
  }  
}
