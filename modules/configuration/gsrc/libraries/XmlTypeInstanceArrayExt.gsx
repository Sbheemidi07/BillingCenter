package libraries

uses gw.xml.XmlTypeInstance

@Export
enhancement XmlTypeInstanceArrayExt : XmlTypeInstance[] {

  function toStringForLogging() : String {
    return this.reduce("", \displayString, breakdownCriteriaInfo ->
        breakdownCriteriaInfo.toStringForLogging() + displayString)
  }

}
