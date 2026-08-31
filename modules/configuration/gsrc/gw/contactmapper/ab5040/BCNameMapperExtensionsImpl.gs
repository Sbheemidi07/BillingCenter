package gw.contactmapper.ab5040

uses gw.webservice.contactapi.NameMapper

@Export
class BCNameMapperExtensionsImpl implements IBCNameMapperExtensions {

  override property get Instance(): NameMapper {
    return gw.contactmapper.ab5040.BCNameMapper.Instance
  }
}