package gw.contactmapper.ab5000

uses gw.webservice.contactapi.NameMapper

@Export
class BCNameMapperExtensionsImpl implements IBCNameMapperExtensions {

  override property get Instance(): NameMapper {
    return BCNameMapper.Instance
  }
}