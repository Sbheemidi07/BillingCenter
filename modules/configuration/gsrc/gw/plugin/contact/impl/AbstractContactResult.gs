package gw.plugin.contact.impl
uses gw.plugin.contact.ContactResult

/**
 * Parent class of all OOTB implementations of the ContactResult interface.  Provides
 * default implementations of the overwriteContactFields method and PrimaryPhoneValue
 * property.  Sub-classes (including customer implementations) can choose to replace
 * or extend these methods if necessary.
 */
@Export
abstract class AbstractContactResult implements ContactResult {
  
  override property get PrimaryPhoneValue() : String {
    if (PrimaryPhoneType == typekey.PrimaryPhoneType.TC_HOME) {
      return this.HomePhoneValue
    } else if (PrimaryPhoneType == typekey.PrimaryPhoneType.TC_WORK) {
      return this.WorkPhoneValue
    } else if (PrimaryPhoneType == typekey.PrimaryPhoneType.TC_MOBILE) {
      return this.CellPhoneValue
    }
    return null
  }

  override property get PrimaryAddressExtraField1() : String {
    return null
  }

  override property get PrimaryAddressExtraField2() : String {
    return null
  }

  override property get PrimaryAddressExtraField3() : String {
    return null
  }

  override property get PrimaryAddressExtraField4() : String {
    return null
  }

  override property get PrimaryAddressExtraField5() : String {
    return null
  }

  override property get PrimaryAddressExtraField6() : String {
    return null
  }

  override property get PrimaryAddressExtraField7() : String {
    return null
  }

  override property get PrimaryAddressExtraField8() : String {
    return null
  }

  override property get PrimaryAddressExtraField9() : String {
    return null
  }

  override property get PrimaryAddressExtraField10() : String {
    return null
  }

}