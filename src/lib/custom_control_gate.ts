import type { Transform, TPointerEvent } from "fabric";
import { type FabricCanvasWrap, deleteZoneFromCanvas } from '$lib/custom_canvas';
import { Control, util, FabricObject, Point } from "fabric";
import { CustomPolygon } from "./custom_canvas";
import { canvasState } from '../store/state.js';

const cornerSize = 32
const editIcon = "data:image/png;base64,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"
const editImageElem = document.createElement('img')
editImageElem.src = editIcon;

const editControlHandler = (eventData: TPointerEvent, transformData: Transform, x: number, y: number): boolean => {
	const targetContour = transformData.target;
	if (!$canvasState) {
        console.error('Canvas not initialized');
        return false;
	}
	if (!targetContour) {
        console.error('Empty target contour on control click. Transform data:', transformData)
        return false
    }
    if (!(targetContour instanceof CustomPolygon)) {
        console.error('Unhandled type. Only CustomPolygon on top of FabricObject has been implemented. Event: control click. Transform data:', transformData)
        return false
    }

	$canvasState?.editContour(targetContour);

	return true;

};

const editRenderControlHandler = (ctx: CanvasRenderingContext2D, left: number, top: number, styleOverride: any, fabricObject: FabricObject): void => {
	
	if (!(fabricObject instanceof CustomPolygon)) return;

	ctx.save()
	ctx.translate(left, top)
	if (fabricObject.angle) {
		ctx.rotate(util.degreesToRadians(fabricObject.angle))
	}
	ctx.drawImage(editImageElem, -cornerSize/2, -cornerSize/2, cornerSize, cornerSize);
	ctx.restore();

}

export const editControl = new Control({
	x: 0.5,
	y: -0.5,
	offsetY: 16,
	offsetX: 20,
	cursorStyle: 'pointer',
	mouseUpHandler: editControlHandler,
	render: editRenderControlHandler,
	sizeX: cornerSize,
	sizeY: cornerSize
});

const reverseIcon = "data:image/png;base64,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"
const reverseImageElem = document.createElement('img')
reverseImageElem.src = reverseIcon;

const reverseControlHandler = (eventData: TPointerEvent, transformData: Transform, x: number, y: number): boolean => {

	const targetContour = transformData.target;
	if (!$canvasState) {
        console.error('Canvas not initialized');
        return false;
	}
	if (!targetContour) {
        console.error('Empty target contour on control click. Transform data:', transformData)
        return false
    }
    if (!(targetContour instanceof CustomPolygon)) {
        console.error('Unhandled type. Only CustomPolygon on top of FabricObject has been implemented. Event: control click. Transform data:', transformData)
        return false
    }
	if (!targetContour.points || targetContour.points.length !== 2) {
		console.error('Error points array', targetContour.points);
        return false;
	}

	targetContour.set({
		points: [
			{ ...targetContour.points[1] },
			{ ...targetContour.points[0] },
		]
	});
	targetContour.setCoords();

	// Recalculate points
	const matrix = targetContour.inner.calcTransformMatrix();
	if (!targetContour.inner.points) {
		console.error('No points in Polygon. Event: modified. Options:', options)
		return false
	}
	const transformedPoints = targetContour.inner.points.map(function (p) {
		return new Point(
			p.x - targetContour.inner.pathOffset.x,
			p.y - targetContour.inner.pathOffset.y
		);
	}).map(function (p) {
		return util.transformPoint(p, matrix);
	});
	targetContour.current_points = transformedPoints;

	const tmp = {
		left: targetContour.notation[1].left,
		top: targetContour.notation[1].top,
	}

	targetContour.notation[1].left = targetContour.notation[0].left;
	targetContour.notation[1].top = targetContour.notation[0].top;
	targetContour.notation[1].setCoords();

	targetContour.notation[0].left = tmp.left;
	targetContour.notation[0].top = tmp.top;
	targetContour.notation[0].setCoords();

	// Update directionVector
	if (targetContour.directionVector && targetContour.current_points && targetContour.current_points.length > 1) {

		const A = {
			x: targetContour.current_points[0].x,
			y: targetContour.current_points[0].y,
		}
		const B = {
			x: targetContour.current_points[1].x,
			y: targetContour.current_points[1].y,
		}
		const L = Math.pow( Math.pow(B.x - A.x, 2) + Math.pow( B.y - A.y ,2) , 0.5)
		const normal = {
			x: (B.y - A.y) / L,
			y: (A.x - B.x) / L
		}

		targetContour.directionVector.left = ( (A.x + B.x) / 2 ) + 14 * normal.x;
		targetContour.directionVector.top = ( (A.y + B.y) / 2 ) + 14 * normal.y;
		targetContour.directionVector.rotate( Math.atan2(normal.y, normal.x) * 180 / Math.PI );
		targetContour.directionVector.setCoords();

	}

	$canvasState.requestRenderAll();

	return true;

};

const reverseRenderControlHandler = (ctx: CanvasRenderingContext2D, left: number, top: number, styleOverride: any, fabricObject: FabricObject): void => {
	
	if (!(fabricObject instanceof CustomPolygon)) return;

	ctx.save()
	ctx.translate(left, top)
	if (fabricObject.angle) {
		ctx.rotate(util.degreesToRadians(fabricObject.angle))
	}
	ctx.drawImage(reverseImageElem, -cornerSize/2, -cornerSize/2, cornerSize, cornerSize);
	ctx.restore();

}

export const reverseControl = new Control({
	x: 0.5,
	y: -0.5,
	offsetY: 50,
	offsetX: 20,
	cursorStyle: 'pointer',
	mouseUpHandler: reverseControlHandler,
	render: reverseRenderControlHandler,
	sizeX: cornerSize,
	sizeY: cornerSize
});

const dropIcon = "data:image/png;base64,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"
const dropImageElem = document.createElement('img')
dropImageElem.src = dropIcon;

const dropControlHandler = (eventData: TPointerEvent, transformData: Transform, x: number, y: number): boolean => {

	const targetContour = transformData.target;
	if (!$canvasState) {
        console.error('Canvas not initialized');
        return false		
	}
	if (!targetContour) {
        console.error('Empty target contour on control click. Transform data:', transformData)
        return false
    }
    if (!(targetContour instanceof CustomPolygon)) {
        console.error('Unhandled type. Only CustomPolygon on top of FabricObject has been implemented. Event: control click. Transform data:', transformData)
        return false
    }

	deleteZoneFromCanvas($canvasState, targetContour.unid);

	return true;

};

const dropRenderControlHandler = (ctx: CanvasRenderingContext2D, left: number, top: number, styleOverride: any, fabricObject: FabricObject): void => {
	
	if (!(fabricObject instanceof CustomPolygon)) return;

	ctx.save()
	ctx.translate(left, top)
	if (fabricObject.angle) {
		ctx.rotate(util.degreesToRadians(fabricObject.angle))
	}
	ctx.drawImage(dropImageElem, -cornerSize/2, -cornerSize/2, cornerSize, cornerSize);
	ctx.restore();

}

export const dropControl = new Control({
	x: 0.5,
	y: -0.5,
	offsetY: 84,
	offsetX: 20,
	cursorStyle: 'pointer',
	mouseUpHandler: dropControlHandler,
	render: dropRenderControlHandler,
	sizeX: cornerSize,
	sizeY: cornerSize
});

let $canvasState: FabricCanvasWrap | undefined
export const canvasStateUnsubscribe = canvasState.subscribe( value => {
	$canvasState = value;
})