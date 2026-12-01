import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from "@nestjs/common";
import {Request, Response} from 'express'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const contx = host.switchToHttp();
        const res = contx.getResponse<Response>();
        const req = contx.getRequest<Request>();

        let statusCode = 
            exception instanceof HttpException
            ? exception.getStatus()
            :HttpStatus.INTERNAL_SERVER_ERROR;

        let messageCode = 
        exception instanceof HttpException
        ? exception.getResponse()
        :'Error interno del servidor';

        if (exception instanceof Error && exception.name == 'CastError'){
            statusCode = HttpStatus.BAD_REQUEST;
            messageCode = 'El ID proporcionado no es valido';
        }
        res.status(statusCode).json({
            statusCode: statusCode,
            timestamp: new Date().toISOString(),
            path: req.url,
            message: messageCode
        })
        }
}