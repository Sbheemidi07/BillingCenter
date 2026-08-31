package gw.api.data

uses gw.api.databuilder.AddressBuilder
uses gw.api.databuilder.CredentialBuilder
uses gw.api.databuilder.UserBuilder
uses gw.api.databuilder.RoleBuilder
uses gw.api.databuilder.UserContactBuilder
uses gw.command.BCBaseCommand

@Export
class UserProvider extends AbstractSampleDataProvider {

  override property get AlreadyLoaded() : boolean {
    return BCBaseCommand.findUser("mpu") != null
  }

  override function load() {
    gw.transaction.Transaction.runWithNewBundle(\bundle -> {
      var puRole = new RoleBuilder()
          .withNameAndPublicId("Portal User")
          .withPermission(SystemPermissionType.TC_ACCTDETEDIT)
          .withPermission(SystemPermissionType.TC_PLCYSEARCH)
          .create(bundle)

      new UserBuilder()
          .withCredential(new CredentialBuilder().withUserName("mpu").withPassword("password"))
          .withRole(puRole)
          .withContact(new UserContactBuilder()
              .withName("Portal", "User")
              .withPrimaryAddress(new AddressBuilder()
                  .withAddressLine1("Maple Drive")
                  .withCity("San Mateo"))
              .withHomePhone(""))
          .create(bundle)
    })
  }

  override property get CollectionName() : String {
    return "PuUser provider"
  }
}
