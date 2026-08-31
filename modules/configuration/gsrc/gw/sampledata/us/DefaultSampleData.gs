package gw.sampledata.us

uses gw.api.database.Query
uses gw.sampledata.AbstractSampleDataCollection

@Export
class DefaultSampleData extends AbstractSampleDataCollection {

  private static final var address = "143 Lake Avenue"

  override property get AlreadyLoaded() : boolean {
    var addressQuery = Query.make(Address).compare(Address#AddressLine1, Equals, address)
    return addressQuery.select().HasElements
  }

  override function load() {
    gw.transaction.Transaction.runWithNewBundle( \ newBundle -> {
      new gw.command.ImportSampleData().withDefault()
    }, this.RunAsUser)
  }
}