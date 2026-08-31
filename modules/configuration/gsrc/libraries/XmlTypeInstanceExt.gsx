package libraries

uses gw.xml.XmlElement
uses gw.xml.XmlTypeInstance

uses java.io.ByteArrayOutputStream

@Export
enhancement XmlTypeInstanceExt : XmlTypeInstance {

  function toStringForLogging() : String {
    var outputStream = new ByteArrayOutputStream()
    var fullInfoClassName = this.$TypeData.Name
    var shortInfoClassName = fullInfoClassName.substring(fullInfoClassName.lastIndexOf(".") + 1)

    toXmlElementWithoutExcessAttributes(new XmlElement(shortInfoClassName, this))
        .writeTo(outputStream)
    return outputStream.toString()
  }

  private function toXmlElementWithoutExcessAttributes(complicatedElement : XmlElement) : XmlElement {
    var simpleElement = new XmlElement(complicatedElement.get$QName().getLocalPart())
    simpleElement.set$SimpleValue(complicatedElement.get$SimpleValue())
    complicatedElement.get$Children().forEach(\complicatedChild -> {
      var simpleChild = toXmlElementWithoutExcessAttributes(complicatedChild)
      simpleElement.addChild(simpleChild)
    })
    return simpleElement
  }

}
