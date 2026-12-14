import { modelTextTexture } from './ModelTextTexture.js'

// Keep the existing company logo, but render role text from the resume-backed
// data rather than the stale captions baked into the supplied images.
export function experienceCard(source, project, renderer)
{
    if(!project?.role) return source
    const image=source.image
    const canvas=document.createElement('canvas')
    canvas.width=image.width>480?1280:960
    canvas.height=canvas.width*9/16
    const scale=canvas.width/960
    const context=canvas.getContext('2d')
    context.fillStyle='#ffffff'
    context.fillRect(0,0,canvas.width,canvas.height)
    const width=image.naturalWidth||image.width, height=image.naturalHeight||image.height
    context.drawImage(image,0,0,width,height*355/540,0,0,canvas.width,355*scale)
    context.textAlign='center';context.textBaseline='middle'
    for(const [text,y,size,color] of [
        [project.role,401,44,'#151515'],
        [`(${project.specialization})`,451,34,'#151515'],
        [project.dates,500,30,'#315878'],
    ])
    {
        context.font=`900 ${size*scale}px Nunito, Arial, sans-serif`
        context.fillStyle=color
        context.fillText(text,canvas.width/2,y*scale,canvas.width*0.9375)
    }
    const result=modelTextTexture(canvas,renderer)
    result.flipY=false
    source.dispose()
    return result
}
