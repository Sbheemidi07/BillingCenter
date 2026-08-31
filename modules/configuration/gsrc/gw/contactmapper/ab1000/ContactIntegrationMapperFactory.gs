package gw.contactmapper.ab1000

uses gw.api.system.BCLoggerCategory

/**
 * Returns the ContactIntegrationMapper to be used by BillingCenter
 * for integration.  It's @Export so customers can make the get() method return
 * a different ContactIntegrationMapper.
 */
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
class ContactIntegrationMapperFactory {
  private static var _logger = BCLoggerCategory.CONTACT_MANAGER_INTEGRATION

  public static function get() : ContactIntegrationMapper {

    var mapper = new gw.contactmapper.ab1000.ContactMapper()
    _logger.trace("ContactIntegrationMapperFactory.get() returned a " + mapper.IntrinsicType.Name)

    return mapper
  }
}
