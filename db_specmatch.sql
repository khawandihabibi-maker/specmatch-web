USE db_specmatch;

DELETE p1 FROM perangkat p1
INNER JOIN perangkat p2
WHERE p1.id > p2.id
  AND p1.nama_perangkat = p2.nama_perangkat;