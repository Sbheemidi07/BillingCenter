package gw.api.data

uses gw.api.databuilder.*
uses gw.api.system.BCLoggerCategory

@Export
class PortalsProvider {

  var _portalsDataCollection : AbstractSampleDataProvider[]

  construct() {
  }

  property get PortalsDataCollection() : AbstractSampleDataProvider[] {
    if (_portalsDataCollection == null) {
      _portalsDataCollection = {
          new UserProvider(),
          new BillingDataProvider()
      }
    }
    return _portalsDataCollection
  }

  function load() {
    PortalsDataCollection.each(\portalsDataLoader -> {
      if (portalsDataLoader.AlreadyLoaded) {
        BCLoggerCategory.INVOICE.info("  - already loaded " + portalsDataLoader.CollectionName)
      } else {
        BCLoggerCategory.INVOICE.info("  - loading " + portalsDataLoader.CollectionName)
        portalsDataLoader.load()
      }
    })
  }

}
