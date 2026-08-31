package gw.webservice.policycenter.bc5000

uses gw.xml.ws.annotation.WsiExportable

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc5000/ContactSummary" )
@Export
final class ContactSummary {
  public var Name : String
  public var Address : String
  public var Phone : String

  construct() {
  }

}
