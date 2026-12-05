export function buildContext(chunks){
    return chunks.map((chunk,index)=>{
        const{text,filePath,paragraphIndex}=chunk.payload;

        return `FilePath - ${filePath} - Paragraph -${paragraphIndex} - "${text}"`
    }).join("\n\n")
}