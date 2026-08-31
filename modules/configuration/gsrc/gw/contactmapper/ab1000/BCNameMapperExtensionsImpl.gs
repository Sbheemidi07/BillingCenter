package gw.contactmapper.ab1000

uses gw.webservice.contactapi.NameMapper

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
class BCNameMapperExtensionsImpl implements IBCNameMapperExtensions {

  override property get Instance(): NameMapper {
    return gw.contactmapper.ab1000.BCNameMapper.Instance
  }
}