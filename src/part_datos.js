const TI={adv:['Adviento','#6a3d9a'],nav:['Navidad','#9a7412'],ord:['Ordinario','#2f7d4a'],cua:['Cuaresma','#6a3d9a'],ss:['Semana Santa','#b3261e'],pas:['Pascua','#9a7412'],todo:['Todo el año','#6b7280'],mar:['Mariano','#2b66b0'],bos:['Don Bosco','#12807a'],aux:['María Auxiliadora','#3b4fb8'],sav:['Domingo Savio','#b0602a']};
const TIO=['adv','nav','ord','cua','ss','pas','todo','mar','bos','aux','sav'];
const MO=[['ent','Entrada'],['per','Perdón'],['glo','Gloria'],['sl','Salmo'],['ale','Aleluya'],['ofe','Ofertorio'],['san','Santo'],['pn','Padre nuestro'],['paz','Paz'],['cor','Cordero de Dios'],['com','Comunión'],['gra','Acción de gracias'],['fin','Salida']];
const MOH={ent:'Al comenzar, mientras el sacerdote entra hacia el altar.',per:'Después del «Yo confieso»: es el «Señor, ten piedad».',glo:'Después del «Señor, ten piedad», antes de la oración colecta.',sl:'Después de la primera lectura; todos repiten la respuesta.',ale:'Antes del Evangelio, con todos de pie.',ofe:'Mientras se llevan el pan y el vino al altar.',san:'Al terminar el prefacio, cuando el sacerdote invita a unirse a los ángeles.',pn:'Después del «Amén» de la plegaria eucarística.',paz:'Al darse la paz. Breve y opcional.',cor:'Mientras el sacerdote parte el pan, después de la paz.',com:'Mientras el sacerdote y la asamblea comulgan.',gra:'Después de la comunión, antes de la oración final.',fin:'Después de la bendición y el «Pueden ir en paz».'};
const MON=Object.fromEntries(MO),MOI=Object.fromEntries(MO.map((m,i)=>[m[0],i]));
const SEED=[
["Vamos cantando al Señor","",["todo"],["ent"]],["Juntos como hermanos","Cesáreo Gabaráin",["todo"],["ent"]],["Qué alegría cuando me dijeron","",["todo"],["ent"]],["Iglesia peregrina","Cesáreo Gabaráin",["todo"],["ent","fin"]],["Alegre la mañana","",["todo","pas"],["ent"]],["Somos un pueblo que camina","",["todo"],["ent"]],["Camina, pueblo de Dios","",["cua","todo"],["ent"]],
["Señor, ten piedad","",["todo"],["per"]],["Perdón, oh Dios mío","Tradicional",["cua"],["per"]],["Gloria a Dios en el cielo","",["todo"],["glo"]],["Tu Palabra me da vida","",["todo"],["ale"]],["Aleluya","",["todo"],["ale"]],["Honor y gloria a ti, Señor Jesús","",["cua","ss"],["ale"]],
["Te presentamos el vino y el pan","",["todo"],["ofe"]],["Bendito seas, Señor","",["todo"],["ofe"]],["Saber que vendrás","",["todo","adv"],["ofe","com"]],["Santo","",["todo"],["san"]],["Cordero de Dios","",["todo"],["cor"]],
["Pescador de hombres","Cesáreo Gabaráin",["todo"],["com"]],["Una espiga","Cesáreo Gabaráin",["todo"],["ofe","com"]],["Yo soy el pan de vida","",["todo"],["com"]],["Amar es entregarse","",["todo"],["com"]],["Hambre de Dios","",["todo"],["com"]],["Un mandamiento nuevo","",["todo","ss"],["com"]],["Danos un corazón","",["todo","cua"],["com","gra"]],
["Cuando el pobre","",["todo"],["gra"]],["Alma misionera","Hna. Glenda",["todo","bos"],["gra","fin"]],["Id y enseñad","",["todo","pas"],["fin"]],["Anunciaremos tu reino, Señor","",["todo"],["fin"]],
["Ven, ven, Señor, no tardes","",["adv"],["ent"]],["Preparad el camino al Señor","",["adv"],["ent","fin"]],["Oh ven, oh ven, Emanuel","",["adv"],["ent","com"]],["Santa María de la esperanza","",["adv","mar"],["fin"]],
["Noche de paz","Joseph Mohr y Franz X. Gruber",["nav"],["com","gra"]],["Dulce Jesús mío","Tradicional · Novena del Niño",["nav"],["ent","fin"]],["Los peces en el río","Tradicional",["nav"],["fin"]],["Campana sobre campana","Tradicional",["nav"],["fin"]],["El tamborilero","",["nav"],["com"]],["Ya viene el niñito","Tradicional ecuatoriano",["nav"],["ent","fin"]],
["Perdona a tu pueblo, Señor","",["cua"],["per","ent"]],["Misericordia, Señor (Salmo 50)","",["cua"],["per","com"]],["Hosanna al Hijo de David","",["ss"],["ent"]],["Donde hay caridad y amor","",["ss","todo"],["ofe","com"]],["Victoria, tú reinarás","",["ss","cua"],["fin"]],
["Resucitó","Kiko Argüello",["pas"],["ent","fin"]],["Este es el día en que actuó el Señor","",["pas"],["ent","ale"]],["Ven, Espíritu Santo","",["pas"],["ent","com"]],
["Santa María del camino","Juan Antonio Espinosa",["mar","aux","todo"],["fin"]],["Bendita sea tu pureza","Tradicional",["mar"],["fin","gra"]],["Salve Regina","Tradicional",["mar"],["fin"]],["Salve, salve, gran Señora","Tradicional",["mar"],["fin"]],
["Himno a María Auxiliadora","",["aux","mar"],["ent","fin"]],["Himno a Don Bosco","",["bos"],["ent","fin"]]];
const FIESTA=[['','Ninguna'],['bos','San Juan Bosco (31 ene)'],['aux','María Auxiliadora (24 may)'],['sav','Domingo Savio (6 may)'],['mar','Fiesta mariana']];
/* Sacramentos y celebraciones: los cantos no traen esta etiqueta, así que se sugieren por los temas del título (peso 3)
   y de la letra (peso 1). n: nombre; p: «para la…»; t/l: raíces del título y de la letra; x: tiempos que no encajan; v: temas que se muestran. */
const CELEB={
 bod:{n:'Boda',p:'la boda',v:'amor, alianza, familia y hogar',x:['nav','adv','cua','ss','pas','mar','aux','sav','bos'],
  t:'boda|matrimonio|espos|novi[oa]s|cana|alianza|hogar|familia|amor',
  l:'boda|matrimonio|espos[oa]s?|novi[oa]s|cana de galilea|alianza|hogar|familia|una sola carne|amaos|amor es paciente|el amor nunca|fiel|para siempre'},
 bau:{n:'Bautizo',p:'el bautizo',v:'agua, luz y vida nueva',x:['nav','adv','cua','ss','pas','mar','aux','sav','bos'],
  t:'bautismo|bautiz|agua|fuente|luz|hijo de dios|hijos de dios|nueva vida|vente a la vida',
  l:'bautismo|bautiz|agua viva|aguas|fuente|renac|nacer de nuevo|hijos? de dios|nueva vida|jordan|luz de cristo|revestid'},
 pco:{n:'Primera comunión',p:'la primera comunión',v:'el pan de vida, la mesa y Jesús amigo',x:['nav','adv','cua','ss','pas','mar','aux','sav','bos'],
  t:'comunion|pan|eucarist|mesa|cena|banquete|amigo',
  l:'primera comunion|pan de vida|pan del cielo|pan vivo|eucarist|comulg|cuerpo de cristo|tu mesa|banquete|ultima cena|jesus amigo|mi amigo|amigo jesus'},
 con:{n:'Confirmación',p:'la confirmación',v:'el Espíritu Santo, el fuego y ser testigos',x:['nav','adv','cua','ss'],
  t:'espiritu|fuego|pentecost|envia|testigo|paloma',
  l:'espiritu santo|ven espiritu|espiritu de dios|fuego|pentecost|dones|testigos|uncion|paloma|sopla'},
 exe:{n:'Exequias (difuntos)',p:'las exequias',v:'resurrección, esperanza y el buen pastor',x:['nav','adv','cua','ss','mar','aux','sav','bos'],
  t:'resurrecc|resucit|esperanza|buen pastor|mi pastor|vida eterna|consuelo|descans|moradas',
  l:'resurrecc|resucit|vida eterna|descans|casa del padre|moradas|buen pastor|mi pastor|consuelo|esperanza|en tus manos|no temas|vivire|vida nueva|cielo nuevo'},
 agr:{n:'Acción de gracias (aniversario, quince años, graduación)',p:'la acción de gracias',v:'gratitud, alabanza y bendición',x:['nav','adv','cua','ss','mar','aux','sav','bos'],
  t:'gracias|alabanza|alabad|bendic|bendito|gloria a dios|celebr|fiesta|alegr',
  l:'gracias|te damos gracias|alabanza|alabad|bendic|bendito|celebr|cantad al senor|alegr|por tantas'}};
const FIX=[[12,8,'Inmaculada Concepción','Solemnidad mariana. Para los salesianos, aniversario del inicio del Oratorio (1841).','mar'],[12,12,'Virgen de Guadalupe','Patrona de América.','mar'],[12,25,'Navidad','Nacimiento del Señor.','nav'],[1,1,'Santa María, Madre de Dios','Solemnidad mariana.','mar'],[1,31,'San Juan Bosco','Fiesta grande de la familia salesiana.','bos'],[5,6,'Santo Domingo Savio','Patrono de los jóvenes salesianos.','sav'],[5,24,'María Auxiliadora','Gran fiesta mariana salesiana.','aux'],[11,21,'Virgen del Quinche','Fiesta mariana muy querida en Pichincha.','mar']];
const FAUTO={'1-31':'bos','5-24':'aux','5-6':'sav','12-8':'mar','12-12':'mar','1-1':'mar','11-21':'mar'};

