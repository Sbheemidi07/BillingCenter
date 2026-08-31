package gw.webservice.policycenter.bc1000

uses gw.xml.ws.annotation.WsiExportable

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc1000/ContactSummary" )
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class ContactSummary {
  public var Name : String
  public var Address : String
  public var Phone : String

  construct() {
  }

}
